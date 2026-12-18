import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.cwd());
const errors = [];

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, acc);
    } else if (/\.(ts|tsx|mjs|js|css)$/.test(entry)) {
      acc.push(full);
    }
  }
  return acc;
}

const srcFiles = walk(join(ROOT, "src"));
const nextConfig = readFileSync(join(ROOT, "next.config.ts"), "utf8");
const vercelJson = readFileSync(join(ROOT, "vercel.json"), "utf8");
const gitignore = readFileSync(join(ROOT, ".gitignore"), "utf8");

// 1. Security headers & poweredByHeader disabled
if (!nextConfig.includes("poweredByHeader: false")) {
  errors.push("next.config.ts must set poweredByHeader: false");
}

for (const header of [
  "Content-Security-Policy",
  "X-Content-Type-Options",
  "X-Frame-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "X-DNS-Prefetch-Control",
  "Cross-Origin-Opener-Policy",
  "Strict-Transport-Security",
]) {
  if (!nextConfig.includes(header)) errors.push(`Missing security header in next.config.ts: ${header}`);
  if (!vercelJson.includes(header)) errors.push(`Missing security header in vercel.json: ${header}`);
}

// 2. Dangerous sinks, login remnants, em dashes, and external link rel
for (const file of srcFiles) {
  const text = readFileSync(file, "utf8");
  for (const sink of ["dangerouslySetInnerHTML", "innerHTML", "eval(", "new Function(", 'type="password"']) {
    if (text.includes(sink)) {
      errors.push(`Forbidden pattern "${sink}" in ${file}`);
    }
  }
  if (text.includes("\u2014")) {
    errors.push(`Forbidden em dash found in ${file}`);
  }
  const blankMatches = text.match(/target="_blank"[^>]*>/g) || [];
  for (const match of blankMatches) {
    if (!match.includes("noopener") || !match.includes("noreferrer")) {
      errors.push(`External link missing rel="noopener noreferrer" in ${file}: ${match}`);
    }
  }
}

if (!gitignore.includes(".env")) {
  errors.push(".gitignore must ignore .env");
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("ALL NEXT.JS SECURITY AND CONTENT CHECKS PASSED.");
