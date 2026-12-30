// Every app on the desktop. The build, dock, launcher, menus, sitemap and tests
// all read this list, so a new app is one entry here plus one template.
// size: the window's preferred width and height in pixels.
export const apps = [
  { id: "projects", name: "Projects", url: "/projects/", icon: "folder", size: [1060, 710], colors: ["#5B9BFF", "#2A64D6"], desktop: "folder",
    description: "Fourteen projects by Ranbir Kumar across AI agents, RAG, machine learning, deep learning, web and robotics." },
  { id: "experience", name: "Experience", url: "/experience/", icon: "briefcase", size: [980, 620], colors: ["#E2A548", "#B06C17"], desktop: "folder",
    description: "Where Ranbir Kumar has worked: Lexsi Labs, IORA, IAMAI and Proeffico Solutions." },
  { id: "achievements", name: "Achievements", url: "/achievements/", icon: "trophy", size: [920, 620], colors: ["#F4BF3F", "#CB8208"], desktop: "folder",
    description: "Competition results: Smart India Hackathon, DD Robocon, the International Rover Challenge and Insightify." },
  { id: "skills", name: "Skills", url: "/skills/", icon: "chart", size: [940, 690], colors: ["#3FBE86", "#177049"], desktop: "app",
    description: "The tools Ranbir Kumar works with, each linked to the projects that used it." },
  { id: "research", name: "Research", url: "/research/", icon: "book", size: [980, 650], colors: ["#9A7CF0", "#5A3FBA"],
    description: "Papers and the published patent by Ranbir Kumar, with their current status." },
  { id: "education", name: "Education", url: "/education/", icon: "cap", size: [780, 510], colors: ["#45B3C4", "#1E7180"],
    description: "Ranbir Kumar's degree, coursework and certificates." },
  { id: "about", name: "About Me", url: "/about/", icon: "person", size: [860, 500], colors: ["#98A4B8", "#566178"],
    description: "Who Ranbir Kumar is, how he got from robotics hardware to AI agents, and what he does off hours." },
  { id: "ask", name: "Ask", url: "/ask/", icon: "chat", size: [560, 640], colors: ["#EC5C7B", "#A3203A"], noindex: true,
    description: "Ask a question about Ranbir Kumar's work and get an answer drawn from this site." },
  { id: "contact", name: "Contact", url: "/contact/", icon: "mail", size: [860, 540], colors: ["#4CA9F5", "#1766B4"],
    description: "Write to Ranbir Kumar, or find his email, phone, LinkedIn and GitHub." },
  { id: "terminal", name: "Terminal", url: "/terminal/", icon: "terminal", size: [760, 480], colors: ["#4A505C", "#1D2027"], noindex: true,
    description: "Explore Ranbir Kumar's portfolio by typing commands." },
];
export const app = (id) => apps.find((a) => a.id === id);

// The site used to be one long page. Links to its sections are still out there.
export const legacy = {
  work: "/projects/", projects: "/projects/", experience: "/experience/", research: "/research/", awards: "/achievements/",
  about: "/about/", education: "/education/", contact: "/contact/", skills: "/skills/",
};
