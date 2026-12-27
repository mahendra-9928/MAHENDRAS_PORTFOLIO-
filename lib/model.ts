import { z } from "zod";

const short = z.string().max(120);
const paragraph = z.string().max(3600);
const link = z
  .string()
  .max(1000)
  .refine((s) => {
    if (!s) return true;
    try {
      return new URL(s).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use a full https:// link");
const photo = z
  .string()
  .regex(
    /^(?:|\/images\/[a-z]+\.webp|\/files\/(?:portrait|office)\.webp|\/files\/[a-f0-9-]{36}\.(?:webp|jpg|png))$/,
  );
export const project = z.object({
  id: z.string().min(1).max(80),
  title: short.trim().min(1, "Add a project name"),
  category: short.trim().min(1, "Choose a category"),
  tools: z.string().max(320),
  summary: paragraph,
  question: paragraph,
  process: paragraph,
  result: paragraph,
  cover: photo,
  gallery: z.array(photo).max(12),
  github: link,
  demo: link,
  visible: z.boolean(),
});
const detail = z.object({
  title: short.trim().min(1, "Add a title"),
  description: paragraph,
});
export const palette = {
  Cobalt: ["#244fff", "#83a6ff"],
  Violet: ["#7231e8", "#bc9aff"],
  Ocean: ["#007669", "#5cdecf"],
  Coral: ["#ce4133", "#ff9585"],
  Rose: ["#be1863", "#ff8aba"],
};
export const schema = z.object({
  first: short.trim().min(1, "Enter your name"),
  last: short,
  role: short,
  description: paragraph,
  location: short,
  status: short,
  portrait: photo,
  aboutPhoto: photo,
  about: paragraph,
  email: z.union([z.string().email().max(240), z.literal("")]),
  linkedin: link,
  github: link,
  resume: z
    .string()
    .regex(/^(?:|\/files\/resume\.pdf|\/files\/[a-f0-9-]{36}\.pdf)$/),
  accent: z.enum(["Cobalt", "Violet", "Ocean", "Coral", "Rose"]),
  brand: z.string().max(5),
  talk: short,
  contact: paragraph,
  workTitle: short,
  skillsTitle: short,
  aboutTitle: short,
  skillStrip: z.string().max(320),
  skills: z.array(detail).max(40),
  education: z.array(detail).max(40),
  projects: z.array(project).max(100),
  showAbout: z.boolean(),
  showSkills: z.boolean(),
});
export type PortfolioData = z.infer<typeof schema>;
export type Project = z.infer<typeof project>;
export type State = {
  revision: number;
  published: PortfolioData;
  draft: PortfolioData | null;
  updated: number;
};
export function visibleData(info: PortfolioData): PortfolioData {
  return {
    ...info,
    projects: info.projects.filter((p) => p.visible),
    ...(!info.showAbout ? { aboutPhoto: "", education: [], about: "" } : {}),
    ...(!info.showSkills ? { skills: [] } : {}),
  };
}
export const parts = (s: string) =>
  s
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
