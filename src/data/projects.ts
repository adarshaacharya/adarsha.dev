export type WebApp = {
  title: string;
  repo: string;
  description: string;
  tags: string[];
  demo?: string;
  /** One-line summary shown in the projects list. */
  summary: string;
  year: number;
};

export const WEB_APPS: WebApp[] = [
  {
    title: "Harbor",
    year: 2026,
    summary: "Open source AI agents that sell, support and run your online shop.",
    repo: "https://github.com/adarshaacharya/harbor",
    demo: "https://getharbor.fyi",
    description:
      "Your shop, on autopilot. Free and open source AI agents that answer customers on WhatsApp, Instagram, Messenger, email and website chat, take orders, send payment links, and book couriers and refunds once the owner approves. Self-hostable with a one-line install.",
    tags: ["TypeScript", "Python", "PostgreSQL", "Docker", "Turborepo"],
  },
  {
    title: "Sajilo",
    year: 2026,
    summary: "Nepali calendar, news, NEPSE and forex in your menu bar.",
    repo: "https://github.com/adarshaacharya/sajilo",
    demo: "https://sajilo.fyi",
    description:
      "All of Nepal, on your menu bar. A free and open source desktop app with an offline Bikram Sambat calendar, Nepali news, NEPSE and bazar rates, forex, rashifal, day plans and other Nepali daily essentials.",
    tags: ["Tauri", "Rust", "React", "TypeScript", "Bun"],
  },
  {
    title: "Cedular",
    year: 2025,
    summary: "AI assistant that schedules meetings from your email threads.",
    repo: "https://github.com/adarshaacharya/cedular",
    demo: "https://cedular.vercel.app/",
    description:
      "Connect your email and get AI-powered scheduling. CC your personal assistant email on meeting requests or chat directly with your AI assistant.",
    tags: ["Next.js", "Prisma", "Better auth", "AI SDK", "Workflow Dev Kit"],
  },
  {
    title: "Humantryx",
    year: 2025,
    summary: "HR management with AI insights on people and performance.",
    repo: "https://github.com/adarshaacharya/humantryx",
    demo: "https://humantryx.vercel.app/",
    description:
      "AI powered human resource management system. Manage employees, track performance, and automate HR tasks with AI-driven insights.",
    tags: ["Next.js", "TRPC", "Better-Auth", "Drizzle", "Shadcn", "Pinecone", "Langchain", "OpenAI"],
  },
  {
    title: "Form Axis",
    year: 2025,
    summary: "Describe a form in a prompt; people fill it in by chatting.",
    repo: "https://github.com/adarshaacharya/form-axis",
    demo: "https://formaxis.vercel.app/",
    description:
      "AI powered form builder with conversational user interfaces. Just type a prompt, share a link, and watch users chat their way to glory.",
    tags: ["Next.js", "Shadcn", "Convex", "Clerk", "Gemini", "Vercel"],
  },
  {
    title: "Bricks",
    year: 2024,
    summary: "Real estate marketplace API, built as a Nest.js SaaS starter.",
    repo: "https://github.com/adarshaacharya/bricks",
    description:
      "An api powered real estate marketplace. Bricks can be starter for building any scalable SaaS product using Nest.js.",
    tags: ["Nest.js", "PostgreSQL", "Prisma", "Docker", "Redis", "oAuth"],
  },
  {
    title: "Mentor Labs",
    year: 2021,
    summary: "Matches students with mentors for live video sessions.",
    tags: ["Typescript", "React", "Redux Toolkit", "Nodejs", "PostgreSQL"],
    description:
      "Apply for mentorship to the top mentors recommended by our powerful algorithm based on your profile. Enjoy one-to-one live mentorship in our interactive video streaming labs for free.",
    repo: "https://github.com/adarshaacharya/MentorLabs",
  },
  {
    title: "CS Overflow",
    year: 2020,
    summary: "Q&A forum for computer science students.",
    repo: "https://github.com/adarshaacharya/CsOverflow",
    description:
      "Q/A forum for Computer Science and Engineering students. Ask a question, contribute an answer and upvote your favourite one.",
    tags: ["Typescript", "React", "Redux", "Nodejs", "PostgreSQL"],
  },
  {
    title: "Pass Man",
    year: 2022,
    summary: "Encrypted password vaults for personal and team credentials.",
    repo: "https://github.com/adarshaacharya/PassMan",
    demo: "https://passmanager.vercel.app/",
    description:
      "Cloud based password manager, create vault for personal and business purpose and store the credentials of different type. Credentials are hashed using AES256 algorithm, and one way hashing is done using Scrypt algorithm.",
    tags: ["Next.js", "Next Auth", "Prisma", "Docker", "Chakra UI"],
  },
  {
    title: "Code Treats",
    year: 2020,
    summary: "In-browser IDE with real-time collaborative rooms.",
    repo: "https://github.com/adarshaacharya/CodeTreats",
    description:
      "In-browser IDE for running, collaborating and saving code snippets. Code Treats supports 10+ languages and 15+ beautiful themes with VS code like text editor. Multiple users can sit on same room, collaborate and talk on real-time.",
    tags: ["Typescript", "React", "Nodejs", "MongoDB", "Socket"],
  },
  {
    title: "E-Complaints",
    year: 2019,
    summary: "Routes public complaints to the right government department.",
    repo: "https://github.com/adarshaacharya/E-Complaints",
    description:
      "A public complaint management app that helps user to send the compaints to different government departments, admin can filter & forward complaints to respective department and department officer will reply to that complaint.",
    tags: ["Node.js", "Express", "Ejs", "MongoDB"],
  },
  {
    title: "Node.js Blog System",
    year: 2019,
    summary: "Blogging boilerplate with real-time comments.",
    repo: "https://github.com/adarshaacharya/NodejsBlogSystem",
    description:
      "Boilerplate for starting the blogging using Node JS, MongoDB and Socket for real time update. User can create profile, post & make comments on posts.",
    tags: ["Node.js", "Express", "Ejs", "MongoDB"],
  },
  {
    title: "Tour 360°",
    year: 2019,
    summary: "360° virtual tours of Nepal with flight and hotel booking.",
    repo: "https://github.com/adarshaacharya/Tour360",
    description:
      "Tour 360° is a virtual reality viewing platform build for VisitNepal2020 that helps to view 360 thumbnails & book flights airplane, hotels hotel and guides boy.",
    tags: ["Php", "MySQL", "Aws"],
  },
] as WebApp[];

export type Tool = {
  title: string;
  repo: string;
  demo: string;
  description: string;
  kind: "npm" | "CLI" | "VS Code";
  year: number;
};

export const TOOLS: Tool[] = [
  {
    title: "states-nepal",
    kind: "npm",
    year: 2021,
    repo: "https://github.com/adarshaacharya/states-nepal",
    demo: "https://www.npmjs.com/package/states-nepal",
    description:
      "Dataset of Nepal's provinces, districts and municipalities.",
  },
  {
    title: "aaja (आज)",
    kind: "CLI",
    year: 2021,
    repo: "https://github.com/adarshaacharya/aaja",
    demo: "https://www.npmjs.com/package/aaja",
    description:
      "Today's Nepali date, tithi and public events in your terminal.",
  },
  {
    title: "ApiHub",
    kind: "VS Code",
    year: 2021,
    repo: "https://github.com/adarshaacharya/ApiHub",
    demo:
      "https://marketplace.visualstudio.com/items?itemName=AadarshaAcharya.api-hub",
    description:
      "Browse free public APIs by category inside VS Code.",
  },
  {
    title: "shitcommits",
    kind: "CLI",
    year: 2021,
    repo: "https://github.com/adarshaacharya/shitcommits",
    demo: "https://www.npmjs.com/package/shitcommits",
    description: "Make git commits with not-so-perfect messages.",
  },
];
