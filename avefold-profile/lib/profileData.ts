export interface ProfileLinkItem {
  id: "github" | "linkedin" | "portfolio" | "email";
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export const PROFILE_DATA = {
  name: "Yogesh Gadhewal",
  initials: "YG",
  handle: "@the-y0gi",
  role: "Full Stack Developer",
  tagline: "Software Engineer · MERN / Next.js / Go",
  email: "yogeshgadhewal28@gmail.com",
  availability: "OPEN TO ROLES & FREELANCE",
  experience: "Full Stack Engineer · Production Web & SaaS",
  bio: "Full Stack Developer and Freelance Software Engineer shipping production web platforms, real-time booking flows, and resilient systems with React, Next.js, Node.js, and MongoDB.",
  coreSkills: ["React.js", "Node.js", "MongoDB"],
  extendedStack: ["Next.js", "TypeScript", "Redis", "PostgreSQL", "Docker"],
  notableProjects: ["Agrimanager", "Our Chess", "RMS POS", "Parks-Smart", "Deer & Dan"],
  links: [
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/the-y0gi",
      href: "https://github.com/the-y0gi",
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "yogesh-gadhewal",
      href: "https://www.linkedin.com/in/yogesh-gadhewal-b9127b225/",
      external: true,
    },
    {
      id: "portfolio",
      label: "Website",
      handle: "yogeshgadhewal.in",
      href: "https://yogeshgadhewal.in",
      external: true,
    },
    {
      id: "email",
      label: "Email",
      handle: "yogeshgadhewal28@gmail.com",
      href: "mailto:yogeshgadhewal28@gmail.com",
      external: false,
    },
  ] satisfies ProfileLinkItem[],
};
