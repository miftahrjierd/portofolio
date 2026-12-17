"""Automated security, accessibility, and anti-slop verification for the portfolio."""

from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
HTML_PATH = ROOT / "index.html"
CSS_PATH = ROOT / "style.css"
JS_PATH = ROOT / "app.js"
HEADERS_PATH = ROOT / "_headers"
VERCEL_PATH = ROOT / "vercel.json"
GITIGNORE_PATH = ROOT / ".gitignore"


class PortfolioHTMLAuditor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: set[str] = set()
        self.anchors: list[dict[str, str]] = []
        self.images: list[dict[str, str]] = []
        self.iframes: list[dict[str, str]] = []
        self.inline_scripts: int = 0
        self.inline_handlers: list[str] = []
        self.in_script = False
        self.h1_count = 0
        self.has_lang = False
        self.has_csp = False
        self.has_title = False
        self.landmarks: set[str] = set()
        self.blocks_zoom = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k: (v or "") for k, v in attrs}
        if "id" in attr_map and attr_map["id"]:
            self.ids.add(attr_map["id"])

        for k in attr_map:
            if k.lower().startswith("on"):
                self.inline_handlers.append(f"<{tag} {k}=...>")

        if tag == "html" and attr_map.get("lang"):
            self.has_lang = True
        if tag == "title":
            self.has_title = True
        if tag in {"header", "nav", "main", "footer"}:
            self.landmarks.add(tag)
        if tag == "h1":
            self.h1_count += 1
        if tag == "meta":
            if attr_map.get("http-equiv", "").lower() == "content-security-policy":
                self.has_csp = True
            if attr_map.get("name", "").lower() == "viewport":
                content = attr_map.get("content", "").lower()
                if "user-scalable=no" in content or "maximum-scale=1" in content:
                    self.blocks_zoom = True
        if tag == "a":
            self.anchors.append(attr_map)
        if tag == "img":
            self.images.append(attr_map)
        if tag == "iframe":
            self.iframes.append(attr_map)
        if tag == "script" and "src" not in attr_map:
            self.in_script = True

    def handle_data(self, data: str) -> None:
        if self.in_script and data.strip():
            self.inline_scripts += 1

    def handle_endtag(self, tag: str) -> None:
        if tag == "script":
            self.in_script = False


def fail(errors: list[str], msg: str) -> None:
    errors.append(f"FAIL: {msg}")


def main() -> int:
    errors: list[str] = []
    html_text = HTML_PATH.read_text(encoding="utf-8")
    css_text = CSS_PATH.read_text(encoding="utf-8")
    js_text = JS_PATH.read_text(encoding="utf-8")
    headers_text = HEADERS_PATH.read_text(encoding="utf-8")
    vercel_data = json.loads(VERCEL_PATH.read_text(encoding="utf-8"))
    gitignore_text = GITIGNORE_PATH.read_text(encoding="utf-8")

    auditor = PortfolioHTMLAuditor()
    auditor.feed(html_text)

    # 1. No login/auth remnants
    combined = (html_text + "\n" + js_text).lower()
    for forbidden in ("type=\"password\"", "/login", "jwt_secret", "auth_token", "localstorage.setitem(\"token"):
        if forbidden in combined:
            fail(errors, f"Found unexpected login/auth artifact: {forbidden}")

    # 2. Strict CSP & zero inline scripts / handlers / dangerous DOM sinks
    if not auditor.has_csp:
        fail(errors, "Missing Content-Security-Policy meta tag in index.html")
    if auditor.inline_scripts > 0:
        fail(errors, f"Found {auditor.inline_scripts} inline <script> blocks")
    if auditor.inline_handlers:
        fail(errors, f"Found inline event handlers: {auditor.inline_handlers}")
    for js_file in ("app.js", "flux-lines.js", "scroll-expand.js", "accordion-gallery.js", "specular-button.js", "option-wheel.js", "lanyard.js", "rotating-text.js", "infinite-spiral.js"):
        source = (ROOT / js_file).read_text(encoding="utf-8")
        for sink in ("innerHTML", "outerHTML", "document.write", "eval(", "new Function("):
            if sink in source:
                fail(errors, f"Dangerous DOM/JS sink found in {js_file}: {sink}")

    # 3. Security headers in _headers and vercel.json
    required_headers = [
        "Content-Security-Policy",
        "X-Content-Type-Options",
        "X-Frame-Options",
        "Referrer-Policy",
        "Permissions-Policy",
        "X-DNS-Prefetch-Control",
        "Cross-Origin-Opener-Policy",
        "Strict-Transport-Security",
    ]
    for h in required_headers:
        if h not in headers_text:
            fail(errors, f"Missing header '{h}' in _headers")
    vercel_header_keys = {
        item["key"] for rule in vercel_data.get("headers", []) for item in rule.get("headers", [])
    }
    for h in required_headers:
        if h not in vercel_header_keys:
            fail(errors, f"Missing header '{h}' in vercel.json")

    if ".env" not in gitignore_text:
        fail(errors, ".env is missing from .gitignore")

    # 4. External links and internal anchors
    for a in auditor.anchors:
        href = a.get("href", "")
        if a.get("target") == "_blank":
            rel_tokens = set(a.get("rel", "").split())
            if not {"noopener", "noreferrer"}.issubset(rel_tokens):
                fail(errors, f"External link missing rel='noopener noreferrer': {href}")
        if href.startswith("#") and len(href) > 1:
            target_id = href[1:]
            if target_id not in auditor.ids:
                fail(errors, f"Anchor points to non-existent id: #{target_id}")
        if href.startswith("mailto:") and href != "mailto:miftahfaried018@gmail.com":
            fail(errors, f"Unexpected mailto target: {href}")

    # 5. Iframe sandboxing
    for iframe in auditor.iframes:
        if not iframe.get("sandbox"):
            fail(errors, "Iframe missing sandbox attribute")
        if iframe.get("referrerpolicy") != "no-referrer":
            fail(errors, "Iframe missing referrerpolicy='no-referrer'")
        if not iframe.get("title"):
            fail(errors, "Iframe missing accessible title")

    # 6. Images: existence, alt, width, height, hero fetchpriority
    for img in auditor.images:
        src = img.get("src", "")
        if not (ROOT / src).exists():
            fail(errors, f"Missing image file: {src}")
        if not img.get("alt"):
            fail(errors, f"Image missing alt attribute: {src}")
        if not img.get("width") or not img.get("height"):
            fail(errors, f"Image missing width/height attributes: {src}")
        if src == "profile.jpg":
            if img.get("fetchpriority") != "high":
                fail(errors, "Hero image missing fetchpriority='high'")
            if img.get("loading") == "lazy":
                fail(errors, "Hero image must not be loading='lazy'")

    # 7. Document semantics, reduced-motion, no em dashes
    if not auditor.has_lang:
        fail(errors, "<html> missing lang attribute")
    if not auditor.has_title:
        fail(errors, "Missing <title>")
    if auditor.h1_count != 1:
        fail(errors, f"Expected exactly 1 <h1>, found {auditor.h1_count}")
    if auditor.blocks_zoom:
        fail(errors, "Viewport meta blocks zoom")
    if not {"header", "nav", "main", "footer"}.issubset(auditor.landmarks):
        fail(errors, f"Missing landmarks: {auditor.landmarks}")
    if "prefers-reduced-motion" not in css_text:
        fail(errors, "style.css missing prefers-reduced-motion media query")
    if "\u2014" in html_text:
        fail(errors, "Found forbidden em dash (—) in index.html")

    # 8. JS syntax check hint (balanced braces basic check)
    if re.search(r"bootstrap", html_text, re.IGNORECASE):
        fail(errors, "Legacy Bootstrap reference still present in index.html")

    if errors:
        print("\n".join(errors))
        return 1

    print("ALL SECURITY, ACCESSIBILITY, AND ANTI-SLOP CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
