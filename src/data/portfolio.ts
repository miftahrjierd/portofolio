export type ProjectCategory = "Web & Product" | "Robotics" | "Experiments";

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  category: ProjectCategory;
  role: string;
  year: string;
  techStack: string[];
  image: string;
  imageFit?: "cover" | "contain";
  repoUrl: string;
  liveUrl?: string;
  details: {
    problem: string;
    solution: string;
    outcome: string;
  };
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  summary: string;
  tags: string[];
}

export interface ResearchItem {
  id: string;
  title: string;
  method: string;
  scope: string;
  summary: string;
  link: string;
}

export interface TechCategory {
  title: string;
  items: string[];
}

export interface PortfolioData {
  siteUrl: string;
  name: string;
  shortName: string;
  headline: string;
  statusBadge: string;
  bio: string;
  location: string;
  email: string;
  socials: {
    github: string;
    linkedin: string;
  };
  projects: ProjectItem[];
  experience: ExperienceItem[];
  research: ResearchItem[];
  techStack: TechCategory[];
}

export const portfolioData: PortfolioData = {
  siteUrl: "https://miftahfaried.vercel.app",
  name: "Miftah Faried",
  shortName: "MF",
  headline: "Information Systems student building dependable web software and robotics systems.",
  statusBadge: "Software Div @ Robotika UNNES · Open for Collaboration",
  bio: "Undergraduate in Information Systems at Universitas Negeri Semarang (UNNES). Focused on fullstack web architecture, embedded software for competitive robotics, and empirical information systems research.",
  location: "Semarang, Central Java, Indonesia",
  email: "miftahfaried018@gmail.com",
  socials: {
    github: "https://github.com/miftahrjierd",
    linkedin: "https://www.linkedin.com/in/miftah-faried-37b7a3286/",
  },
  projects: [
    {
      id: "tanggap-semarang",
      title: "Projek Tanggap Semarang",
      summary: "Fullstack disaster information and emergency response web app for Semarang.",
      category: "Web & Product",
      role: "Fullstack Developer",
      year: "2025",
      techStack: ["TypeScript", "React 19", "Express 5", "Leaflet", "SQLite"],
      image: "/images/tanggap-logo.png",
      imageFit: "contain",
      repoUrl: "https://github.com/miftahrjierd/Projek-Tanggap-Semarang",
      details: {
        problem:
          "Local disaster updates and emergency reports are often scattered across channels, slowing situational awareness during critical events.",
        solution:
          "Built a fullstack React 19 and Express 5 platform integrating interactive Leaflet geospatial mapping, SQLite persistence, and an AI assistant for rapid guidance.",
        outcome:
          "Delivered as a complete Semester 3 Web Programming project with containerized Docker setup and clear end-to-end reporting workflows.",
      },
    },
    {
      id: "panggung-lokal",
      title: "Panggung Lokal",
      summary: "Curated web platform connecting local Indonesian bands directly with event organizers.",
      category: "Web & Product",
      role: "Fullstack Developer",
      year: "2025",
      techStack: ["TypeScript", "React", "Node.js", "SQL"],
      image: "/images/panggung-lokal-logo.jpeg",
      imageFit: "cover",
      repoUrl: "https://github.com/miftahrjierd/panggung-lokal",
      details: {
        problem:
          "Independent Indonesian musicians and local event organizers (cafes, campuses, EOs, wedding planners) struggle with opaque booking workflows.",
        solution:
          "Designed and implemented a structured TypeScript web platform for discovering curated talent and coordinating direct, transparent bookings.",
        outcome:
          "Established modular database migrations, automated test suites, and clean discovery-to-booking flows.",
      },
    },
    {
      id: "pos-microbusiness",
      title: "POS System for Microbusinesses",
      summary: "Streamlined point-of-sale application tailored to daily microbusiness transactions.",
      category: "Web & Product",
      role: "Software & UI Builder",
      year: "2025",
      techStack: ["TypeScript", "React", "SQLite", "UI Design"],
      image: "/images/pos-logo.png",
      imageFit: "contain",
      repoUrl: "https://github.com/miftahrjierd/POS-",
      details: {
        problem:
          "Small food-and-beverage microbusinesses often rely on manual paper notes, making daily sales tracking and order speed error-prone.",
        solution:
          "Built a focused cashier interface with fast item entry, clear cart summaries, and structured local order recording.",
        outcome:
          "Produced a practical, low-friction POS foundation ready for daily stall operations.",
      },
    },
    {
      id: "robotics-atr-antares",
      title: "Robotics ATR-Antares (KRAI 2027)",
      summary: "Software and control engineering for Robotika UNNES under UKM Riptek.",
      category: "Robotics",
      role: "Software Division",
      year: "2025 - Present",
      techStack: ["C/C++", "Microcontrollers", "Sensors", "Control Systems"],
      image: "/images/atr-antares.jpg",
      imageFit: "contain",
      repoUrl: "[TODO]",
      details: {
        problem:
          "Competition robots require reliable sensor reading, deterministic actuation, and modular firmware that teammates can debug quickly under match pressure.",
        solution:
          "Contributing to software architecture, sensor-actuator integration, and screening exercises for Robotika UNNES preparation toward KRAI 2027.",
        outcome:
          "Strengthening team software reliability and onboarding new software members through structured technical mentoring.",
      },
    },
    {
      id: "badminton-reservation",
      title: "Badminton Court Reservation",
      summary: "Web-based court scheduling and booking system built with PHP and MySQL.",
      category: "Experiments",
      role: "Web Developer",
      year: "2024",
      techStack: ["PHP", "MySQL", "HTML5", "CSS3"],
      image: "/images/badminton-preview.png",
      imageFit: "cover",
      repoUrl: "https://github.com/miftahrjierd/badminton",
      details: {
        problem:
          "Manual badminton court bookings over chat frequently lead to double-booked time slots and unclear availability.",
        solution:
          "Implemented a relational MySQL schema and PHP booking interface to track court schedules and customer reservations.",
        outcome:
          "Validated end-to-end CRUD scheduling workflows as an applied database and backend web experiment.",
      },
    },
  ],
  experience: [
    {
      id: "robotika-unnes",
      organization: "Robotika UNNES (UKM Riptek)",
      role: "Software Division, KRAI 2027 Preparation",
      period: "2025 - Present",
      summary:
        "Developing embedded software, control routines, and technical documentation for competitive robotics preparation.",
      tags: ["Robotics", "Embedded", "Team Engineering"],
    },
    {
      id: "reactor-2026",
      organization: "Robotic School REACTOR 2026",
      role: "Mentor & Software Screening",
      period: "2026",
      summary:
        "Mentored prospective robotics members on programming fundamentals and led technical software screening evaluations.",
      tags: ["Mentorship", "Screening", "Software"],
    },
    {
      id: "tech-league-2026",
      organization: "Tech League 2026",
      role: "UI/UX Team Lead",
      period: "2026",
      summary:
        "Led user research synthesis, wireframing, and interactive Figma prototyping to align product usability with technical constraints.",
      tags: ["UI/UX", "Leadership", "Figma"],
    },
    {
      id: "maju-on-hackathon",
      organization: "MAJU:ON Hackathon",
      role: "Product & Software Builder",
      period: "2025",
      summary:
        "Collaborated under tight hackathon timelines to scope user problems, architect a working prototype, and pitch the solution.",
      tags: ["Hackathon", "Rapid Prototyping"],
    },
    {
      id: "ai-camp-dbs",
      organization: "AI Camp DBS Foundation",
      role: "Program Participant",
      period: "2025",
      summary:
        "Completed applied training in practical software engineering and AI-assisted application workflows.",
      tags: ["AI Literacy", "Engineering"],
    },
  ],
  research: [
    {
      id: "tam3-ai-lms",
      title: "Extended TAM3: AI Adoption in Learning Management Systems",
      method: "PLS-SEM (SmartPLS)",
      scope: "160+ student respondents",
      summary:
        "Empirical evaluation of perceived usefulness, ease of use, and external determinants driving AI feature adoption inside university LMS environments.",
      link: "[TODO]",
    },
    {
      id: "ahp-topsis",
      title: "Multi-Criteria Decision Support Using AHP-TOPSIS",
      method: "AHP + TOPSIS",
      scope: "Decision modeling study",
      summary:
        "Combined Analytic Hierarchy Process (AHP) pairwise weighting with TOPSIS distance ranking to produce transparent, reproducible multi-criteria selections.",
      link: "[TODO]",
    },
  ],
  techStack: [
    {
      title: "Web / Software",
      items: [
        "TypeScript",
        "JavaScript",
        "React",
        "Next.js",
        "Express",
        "PHP",
        "HTML5",
        "CSS3",
        "Tailwind CSS",
        "Leaflet",
      ],
    },
    {
      title: "Robotics / Embedded",
      items: ["C/C++", "Arduino", "Microcontroller I/O", "Sensor Integration", "Actuator Control"],
    },
    {
      title: "Data / Tools",
      items: ["MySQL", "SQLite", "SmartPLS (PLS-SEM)", "Git & GitHub", "Figma", "Docker", "VS Code"],
    },
  ],
};
