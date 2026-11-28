export const site = {
  name: "Aero Technology",
  cta: "Start a Project",
  contactUrl: "https://aerotechnology.in/#enquiry",
  location: "India",
  copyright: "© 2026 Aero Technology. All rights reserved.",
  heroTitle: ["We Build", "Digital Products", "That Matter."],
  heroIntro: "We help ambitious teams replace fragile workflows with clear, useful software — from customer-facing products to the systems that keep the work moving.",
  intro: "We work with businesses, creators, startups and organizations to design and build practical digital products — software that is clear to use, dependable to run and ready to grow.",
  about: "Aero Technology is a software development company. We bring development, design, automation, AI and infrastructure together under one team, so the products we build are practical, coherent and maintainable.",
  contactIntro: "Have an idea, business problem or digital product in mind? Let’s turn it into something real.",
  socials: [{ label: "Instagram", href: "https://instagram.com/crosscut0109" }],
  chapters: [
    { id: "home", label: "Aero Technology" },
    { id: "services", label: "Services", title: ["Development", "Services"], description: "From concept to deployment, we build the technology behind modern businesses." },
    { id: "solutions", label: "Solutions", title: ["Products built", "to be used"], description: "Software for the people who buy from you and the teams who keep the business running." },
    { id: "work", label: "Selected Work", title: ["Selected work"] },
    { id: "process", label: "Process", title: ["A clear path from", "idea to launch"] },
    { id: "why-aero", label: "Why Aero", title: ["Why Aero"] },
    { id: "about", label: "About", title: ["Technology built around your goals"] },
    { id: "contact", label: "Contact", title: ["Let’s build your next project"] },
  ],
  stages: ["Discover", "Design", "Build", "Deploy"],
  film: [
    { label: "Discover / Design", title: "Map the way your team works.", image: "/media/aero-process-design-blue.webp" },
    { label: "Build", title: "Build it. Test it with real workflows.", image: "/media/aero-process-build-blue.webp" },
    { label: "Deploy", title: "Launch, monitor, and improve.", image: "/media/process-launch.webp" },
  ],
} as const;

export const services = [
  { title: "Web development", description: "Fast, accessible websites built to convert and to last." },
  { title: "Mobile applications", description: "The same experience, designed to feel at home on a phone." },
  { title: "AI & automation", description: "AERO GPT handles an order enquiry, sends an email, and passes the order along." },
  { title: "Custom software", description: "The order reaches the CRM, ready for the team to act on." },
  { title: "UI / UX design", description: "Clearer spacing, a simpler layout, and color that guides the next action." },
  { title: "Backend & cloud", description: "The application sends data to the server and syncs it to the cloud." },
];

export const solutions = [
  { title: "Business Platforms", description: "Portals, booking and management systems that run day-to-day operations.", image: "business-platforms-blue", alt: "Colleagues coordinating work around a table of laptops" },
  { title: "SaaS Applications", description: "Multi-tenant products with billing, roles and a roadmap-ready codebase.", image: "saas-applications-blue", alt: "Business analytics displayed on a laptop" },
  { title: "Mobile Apps", description: "Android, iOS and cross-platform apps with clean, dependable UX.", image: "mobile-apps-blue", alt: "A person using an app on a smartphone" },
  { title: "E-commerce Systems", description: "Storefronts and back-office tooling built around your catalogue and workflow.", image: "ecommerce-systems-blue", alt: "A small business team packing online orders" },
  { title: "AI Assistants", description: "Chat and task assistants connected to your own data and processes.", image: "ai-assistants-royal", alt: "A dark smart speaker with an illuminated ring" },
  { title: "Automation Platforms", description: "Pipelines that connect your tools and remove manual hand-offs.", image: "automation-platforms-blue", alt: "A computer monitor displaying application code" },
  { title: "Internal Business Tools", description: "Dashboards and admin panels your team will actually enjoy using.", image: "internal-tools-blue", alt: "An operations team working on laptops" },
  { title: "Cloud Systems", description: "APIs, databases and deployments designed to grow with demand.", image: "cloud-systems-blue", alt: "Server racks in a data center" },
];

export const projects = [
  {
    name: "PanVibes Exim",
    host: "panvibes.com",
    href: "https://panvibes.com/",
    category: "B2B trade website",
    description: "An export website with a product catalogue and quote enquiries for international ingredient buyers.",
    image: "/media/panvibes-exim.webp",
    screen: "/media/panvibes-exim-screen.webp",
    color: "exim",
  },
  {
    name: "Hindustan Machine Tools",
    host: "hindustanmachinetools.com",
    href: "https://www.hindustanmachinetools.com/",
    category: "Industrial engineering website",
    description: "An industrial engineering site that brings greenfield development, plant relocation and equipment services into one place.",
    image: "/media/hindustan-machine-tools.webp",
    screen: "/media/hindustan-machine-tools-screen.webp",
    color: "hmt",
  },
  {
    name: "Gaamup Properties",
    host: "gaamupproperties.com",
    href: "https://gaamupproperties.com/",
    category: "Property website",
    description: "An interactive property discovery site that uses a railway journey to introduce homes and developments.",
    image: "/media/gaamup-properties.webp",
    screen: "/media/gaamup-properties-screen.webp",
    color: "gaamu",
  },
  {
    name: "PanVibes Online",
    host: "panvibesonline.com",
    href: "https://panvibesonline.com/",
    category: "E-commerce website",
    description: "An interactive PanPops storefront where shoppers can explore four makhana flavours and build a mixed box.",
    image: "/media/panvibes-online.webp",
    screen: "/media/trace-laptop-delivery.webp",
    color: "panpops",
  },
];

export const process = [
  "Understand the business, users and requirements.",
  "Plan the product architecture and user experience.",
  "Develop, integrate and test the product.",
  "Launch, monitor and continuously improve.",
];

export const principles = [
  { title: "Clean & Modern Design", description: "Interfaces that are clear, consistent and built to age well." },
  { title: "Fast Delivery & Deployment", description: "Focused scope and steady iterations keep projects moving." },
  { title: "Scalable Architecture", description: "Sensible foundations so your product can grow with you." },
  { title: "Ongoing Support", description: "We stay involved after launch through monitoring, fixes and improvements." },
];

export const projectTypes = ["Website", "Mobile App", "AI & Automation", "Custom Software", "UI / UX Design", "Backend & Cloud", "Other"];
export const budgets = ["Under $5k", "$5k – $15k", "$15k – $30k", "$30k – $75k", "$75k+"];
export const timelines = ["ASAP", "2–4 weeks", "1–3 months", "3–6 months", "Flexible"];
export const number = (index: number) => String(index + 1).padStart(2, "0");
