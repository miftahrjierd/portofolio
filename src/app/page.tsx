import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { FooterContact } from "@/components/FooterContact";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ResearchSection } from "@/components/ResearchSection";
import { TechStackSection } from "@/components/TechStackSection";
import { portfolioData } from "@/data/portfolio";

export default function HomePage() {
  return (
    <>
      <Navbar name={portfolioData.name} />
      <main id="main-content">
        <Hero data={portfolioData} />
        <ProjectsSection projects={portfolioData.projects} />
        <ExperienceTimeline items={portfolioData.experience} />
        <ResearchSection items={portfolioData.research} />
        <TechStackSection categories={portfolioData.techStack} />
      </main>
      <FooterContact data={portfolioData} />
    </>
  );
}
