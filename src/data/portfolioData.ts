export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  image: string;
  link: string;
}

export interface ExperienceStep {
  phase: string;
  title: string;
  org: string;
  period: string;
  live: boolean;
  progress: number;
  /** Which 3D emblem the Journey card renders for this step. */
  model: "laptop" | "code" | "sparkle" | "trophy" | "cap";
  description: string;
  points: string[];
}

export interface TechGroup {
  category: string;
  color: string;
  items: string[];
}

export const SECTION_IDS = ["home", "journey", "stack", "work", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface NavLink {
  label: string;
  id: SectionId;
}

export const HERO = {
  headline: ["Builder. Brewer.", "Explorer."],
  body: "Full-stack engineer turning messy product problems into software that ships, converts and scales.",
};

export const ABOUT = {
  statement:
    "I'm Oscar. I like the unglamorous middle of software: the data model, the edge cases, and the automation that quietly saves a team hours every week. These days I build full-stack products with LLMs and AI agents in the loop.",
  facts: [
    { value: "Top 50", label: "of 1000+ ideas at TBC Startup Fest" },
    { value: "1st runner-up", label: "at the same festival, Kathmandu" },
    { value: "BSc CS", label: "Taylor's University, IIMS College" },
  ],
};

export const PROJECTS: Project[] = [
  {
    id: "tombster",
    name: "Tombster",
    tagline: "Free daily pixel-art guessing games",
    description:
      "A home for daily pixel-art guessing games. Every game opens one new puzzle a day, the same for everyone. No download, no sign-up.",
    tags: ["Next.js", "React", "Vercel", "Pixel art"],
    image: "/media/Tombster.jpg",
    link: "https://tombster.me/",
  },
  {
    id: "amplify",
    name: "Amplify AI",
    tagline: "Your intelligent conversation companion",
    description:
      "The AI chat application built on React, TypeScript, Supabase and Edge Functions for customized Poppy AI integration.",
    tags: ["React", "TypeScript", "Supabase", "Database", "Edge Function", "Poppy AI API"],
    image: "/media/Amplify.jpg",
    link: "https://www.growonyt.com/",
  },
  {
    id: "gymbuddy",
    name: "GymBuddy",
    tagline: "Gym Management System",
    description: "A gym management system for members, plans and check-ins, built with PHP and MySQL.",
    tags: ["PHP", "MySQL", "Tailwind CSS", "JSON", "AJAX"],
    image: "/media/SS2.jpg",
    link: "https://www.youtube.com/watch?v=YiwaMS80IBo",
  },
  {
    id: "clarity",
    name: "Clarity",
    tagline: "Your AI-powered personal finance tracker",
    description:
      "MERN architecture integrated with AI to automatically categorize expenses and income as per user input.",
    tags: ["React", "Node.js", "Express", "MongoDB", "AI"],
    image: "/media/Clarity.jpg",
    link: "https://clarity-oscar.vercel.app/",
  },
];

export const TECH_GROUPS: TechGroup[] = [
  { category: "Frontend", color: "#5ec8ff", items: ["React", "Next.js", "Tailwind CSS", "Three.js"] },
  { category: "Backend", color: "#3fd67a", items: ["PHP", "Node.js", "Express", "Hono", "Python", "REST API"] },
  { category: "Data & Cloud", color: "#e8b000", items: ["Supabase", "Docker", "MongoDB", "SQL", "PostgreSQL", "AWS", "Power BI"] },
  { category: "AI & Automation", color: "#a78bfa", items: ["n8n", "TensorFlow", "LangChain"] },
  { category: "AI Agents", color: "#d97757", items: ["Claude", "Codex", "Antigravity", "Cursor", "Gemini", "GitHub Copilot"] },
];

export const EXPERIENCE: ExperienceStep[] = [
  {
    phase: "Phase 01",
    title: "Software Engineer",
    org: "LeftclickTech",
    period: "Apr 2026 - Present",
    live: true,
    progress: 62,
    model: "laptop",
    description: "Developed a full-stack, in-house human resources and leave management system.",
    points: [
      "Built check-in/out, automatic invoice generation, email sending, ticketing, leave calendar, and leave balancing features.",
      "Developed automation workflows for AI content generation and bulk email.",
      "Worked closely with different LLMs and AI agents.",
    ],
  },
  {
    phase: "Phase 02",
    title: "Software Developer",
    org: "Amplify Views",
    period: "Jun - Dec 2025",
    live: false,
    progress: 100,
    model: "code",
    description:
      "Built an AI-powered web platform focused on smooth user interactions and reliable backend integrations.",
    points: [
      "Developed an interactive AI conversation platform.",
      "Integrated external AI APIs for dynamic real-time responses.",
      "Implemented secure authentication and upload workflows.",
    ],
  },
  {
    phase: "Phase 03",
    title: "AI Content Generator",
    org: "Freelance",
    period: "Mar - Jul 2025",
    live: false,
    progress: 100,
    model: "sparkle",
    description:
      "Generated and optimized AI content while improving response quality through practical prompt engineering.",
    points: [
      "Generated and optimized content using AI workflows.",
      "Built prompt patterns for accurate and consistent responses.",
      "Researched market trends and tools for better output quality.",
    ],
  },
  {
    phase: "Phase 04",
    title: "Achievements",
    org: "TBC Startup Fest",
    period: "Kathmandu",
    live: false,
    progress: 100,
    model: "trophy",
    description: "Recognized at The British College Startup Fest in Kathmandu for innovation and execution.",
    points: ["Selected in Top 50 ideas among 1000+ applicants.", "Won first runner-up award."],
  },
  {
    phase: "Phase 05",
    title: "Education & Certifications",
    org: "Taylor's University · IIMS",
    period: "2023 - 2026",
    live: false,
    progress: 100,
    model: "cap",
    description:
      "Built strong fundamentals through formal study and practical certifications in MERN and Python AI.",
    points: [
      "Bachelor of Computer Science, Taylor's University - IIMS College.",
      "MERN Stack Development Course (80 hours, 2025).",
      "Python with AI, Boardway Infosys (Dec 2024 - Feb 2025).",
    ],
  },
];

export const NAV_LINKS: NavLink[] = [
  { label: "Home", id: "home" },
  { label: "Journey", id: "journey" },
  { label: "Stack", id: "stack" },
  { label: "Work", id: "work" },
  { label: "Contact", id: "contact" },
];

export const PROFILE_IMAGE = "/uploads/Profile_Image.png";

export const CV_PATH = "/uploads/OscarDhamala_CV.pdf";

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/in/oscar-dhamala-3b800a246/",
  github: "https://github.com/200-ui",
  whatsapp: "https://wa.me/9779869112525",
  email: "https://mail.google.com/mail/?view=cm&fs=1&to=oscardhamala117@gmail.com",
};

export const EMAIL = "oscardhamala117@gmail.com";
