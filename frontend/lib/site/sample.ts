import type { ResumeData } from "@/lib/types"

/** Demo résumé used for the landing-page theme gallery. */
export const SAMPLE_RESUME: ResumeData = {
  name: "Alex Morgan",
  job_title: "Full-Stack Developer",
  hero_description: "I design and build fast, accessible web products, from the database to the last pixel.",
  about_description:
    "I'm a full-stack developer who loves turning messy problems into simple, reliable software. I've shipped products used by thousands of people, and I care as much about clean code as I do about the people using it.",
  skills: ["TypeScript", "React", "Next.js", "Node.js", "Python", "PostgreSQL", "AWS", "Docker", "Figma"],
  Experience: [
    {
      Position: "Software Engineer",
      Company: "Northwind Labs",
      start_date: "2023",
      end_date: "Present",
      description: "Lead developer on the customer dashboard. Cut page load time by 48% and shipped real-time collaboration.",
      Skills: ["Next.js", "GraphQL", "AWS"],
    },
    {
      Position: "Frontend Intern",
      Company: "Brightside",
      start_date: "2022",
      end_date: "2022",
      description: "Built a design-system component library adopted across four product teams.",
      Skills: ["React", "Storybook"],
    },
  ],
  projects: [
    { title: "CampusCart", desc: "A marketplace for students to trade textbooks, with 2,000+ monthly users.", tech: ["Next.js", "Stripe", "Postgres"], link: "" },
    { title: "DocuMind", desc: "An AI study assistant that answers questions over your course notes.", tech: ["Python", "LangChain"], link: "" },
    { title: "Pixel Pals", desc: "A multiplayer pixel-art canvas built for a 48-hour hackathon. Won first prize.", tech: ["WebSockets", "Canvas"], link: "" },
  ],
  education: [
    { Degree_name: "B.Tech, Computer Science", Institute_name: "State Institute of Technology", Marks: "GPA 3.8 / 4.0", start_date: "2019", end_date: "2023" },
  ],
  Achievements: [
    { achievement_name: "Winner, HackState 2023", institute_name: "HackState", description: "Best overall project out of 120 teams." },
  ],
  Position_of_responsibility: [
    { position_name: "President", soc_name: "Coding Club", description: "Grew membership from 40 to 300 and ran weekly workshops." },
  ],
  Contact_Info: {
    Email: "alex@example.com",
    LinkedIn: "linkedin.com/in/alexmorgan",
    GitHub: "github.com/alexmorgan",
    Location: "Remote",
  },
  case_studies: [
    {
      id: "sample-campuscart",
      title: "Scaling CampusCart to 2,000 monthly users",
      summary: "How a weekend textbook-swap idea became the default marketplace on campus.",
      role: "Founder & full-stack engineer",
      date: "2022",
      tags: ["Next.js", "Stripe", "Postgres"],
      link: "",
      body: "## The problem\nStudents were overpaying for textbooks they used for one semester.\n\n## What I built\n- Listings with ISBN lookup\n- Stripe checkout with campus pickup\n\n## Outcome\n**2,000+ monthly users** within a year.",
    },
  ],
}
