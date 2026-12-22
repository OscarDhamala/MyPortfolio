import { ComponentType } from "react";
import {
  SiDocker,
  SiMongodb,
  SiMysql,
  SiN8N,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSupabase,
  SiTensorflow,
  SiTailwindcss,
  SiThreedotjs,
  SiExpress,
  SiHono,
  SiLangchain,
  SiClaude,
  SiCursor,
  SiGooglegemini,
  SiGithubcopilot,
} from "react-icons/si";
import { FaAws } from "react-icons/fa";
import { ChartBar, BracketsCurly, OpenAiLogo, Planet } from "@phosphor-icons/react";

export interface TechIconDef {
  icon: ComponentType<{ size?: number | string; color?: string; className?: string }>;
  color: string;
  /** One-line explainer shown in the Stack tooltip. */
  about: string;
}

export const TECH_ICON_MAP: Record<string, TechIconDef> = {
  React: { icon: SiReact, color: "#61DAFB", about: "Component-based JavaScript library for building interactive interfaces." },
  "Next.js": { icon: SiNextdotjs, color: "currentColor", about: "React framework with routing, server rendering and API routes built in." },
  Supabase: { icon: SiSupabase, color: "#3ECF8E", about: "Open-source Postgres platform with auth, storage and edge functions." },
  PHP: { icon: SiPhp, color: "#8892BF", about: "Server-side language that powers a large share of the web." },
  "Node.js": { icon: SiNodedotjs, color: "#5FA04E", about: "JavaScript runtime for building servers, APIs and tooling." },
  Python: { icon: SiPython, color: "#3776AB", about: "General-purpose language for backends, scripting, data and AI." },
  Docker: { icon: SiDocker, color: "#2496ED", about: "Packages apps into containers that run the same everywhere." },
  n8n: { icon: SiN8N, color: "#EA4B71", about: "Workflow automation tool that connects apps, APIs and AI models." },
  MongoDB: { icon: SiMongodb, color: "#47A248", about: "Document database that stores flexible, JSON-like records." },
  SQL: { icon: SiMysql, color: "#4479A1", about: "The standard language for querying relational databases." },
  PostgreSQL: { icon: SiPostgresql, color: "#336791", about: "Robust open-source relational database with rich SQL support." },
  AWS: { icon: FaAws, color: "#FF9900", about: "Amazon's cloud platform for compute, storage and managed services." },
  "Power BI": { icon: ChartBar, color: "#F2C811", about: "Microsoft's tool for interactive reports and data dashboards." },
  TensorFlow: { icon: SiTensorflow, color: "#FF6F00", about: "Google's open-source library for training machine learning models." },
  "REST API": { icon: BracketsCurly, color: "#38BDF8", about: "Designing HTTP APIs around resources, verbs and status codes." },
  "Tailwind CSS": { icon: SiTailwindcss, color: "#38BDF8", about: "Utility-first CSS framework for styling directly in markup." },
  "Three.js": { icon: SiThreedotjs, color: "currentColor", about: "Library for rendering real-time 3D graphics in the browser with WebGL." },
  Express: { icon: SiExpress, color: "currentColor", about: "Minimal Node.js web framework for routing and middleware." },
  Hono: { icon: SiHono, color: "#FF5B11", about: "Small, fast web framework for edge runtimes, Bun and Node.js." },
  LangChain: { icon: SiLangchain, color: "#1C9B8C", about: "Framework for building LLM apps with tools, memory and retrieval." },
  Claude: { icon: SiClaude, color: "#D97757", about: "Anthropic's AI model, used for coding, writing and reasoning." },
  Codex: { icon: OpenAiLogo, color: "currentColor", about: "OpenAI's coding agent that writes, edits and reviews code." },
  // Antigravity has no published logo in any icon set; a neutral glyph stands in.
  Antigravity: { icon: Planet, color: "#4285F4", about: "Google's agent-first IDE where AI agents plan and build features." },
  Cursor: { icon: SiCursor, color: "currentColor", about: "AI-native code editor built on top of VS Code." },
  Gemini: { icon: SiGooglegemini, color: "#8E75B2", about: "Google's family of multimodal AI models." },
  "GitHub Copilot": { icon: SiGithubcopilot, color: "currentColor", about: "AI pair programmer that suggests code right inside the editor." },
};
