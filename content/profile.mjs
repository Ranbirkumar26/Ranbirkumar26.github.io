// Everything on the site that is not a project or the Experience section.
// Primary source: the flagship resume (assets/Ranbir_Kumar_Resume.pdf).
// Experience lives in experience.json and is protected by test/site.test.mjs.

export const profile = {
  name: "Ranbir Kumar",
  headline: "I build AI agents and robots that hold up in the real world.",
  intro: "AI agent intern at Lexsi Labs, Rover Lead at Technocrats Robotics, and a computer science student at VIT Chennai. I care about systems that can show their evidence.",
  availability: "Open to internships, research and full-time roles",
  now: "AI Agent Intern at Lexsi Labs, and Rover Lead at Technocrats Robotics",
  base: "India (Chennai / Noida)",
  email: "rk26.ftw@gmail.com",
  phone: "+91 83760 86612",
  site: "https://ranbirkumar26.github.io/",
  github: "https://github.com/Ranbirkumar26",
  linkedin: "https://www.linkedin.com/in/ranbirkumar-ai/",
  resume: "assets/Ranbir_Kumar_Resume.pdf",
};

export const about = [
  "My route into AI ran through hardware. I joined Technocrats Robotics as a mechanical member in my first year, and the problems that pulled me in kept moving up the stack: from the rover's frame to the vision system that decides where it can drive safely. That work grew into an accepted paper, and into leading the rover department.",
  "The same pattern kept repeating. A computer vision internship became four pipelines running on Jetson hardware. A document Q&A prototype became IORA DocQA, a shipped product with real users. If something I build works, I want it deployed, not archived in a notebook.",
  "Today I work on AI agents at Lexsi Labs: benchmarking the Mason agent against Codex and Claude, building its computer-use agent, and tuning the harness so it costs less and scores higher.",
];

export const offHours = [
  { name: "Gym", text: "Strength training is the habit that sets the pace for the rest of the week. It also led to Agla Rep, a coach that judges each rep.", project: "agla-rep" },
  { name: "Cricket", text: "The reason the project map on this site is a wagon wheel, the chart commentators use to show where a batter scored." },
  { name: "Cooking", text: "The foodie side leaks into the work, which is why there's a food-delivery model and a shared grocery cart in the list.", project: "craveconnect" },
];

export const education = {
  degree: "B.Tech, Computer Science (AI and ML)",
  school: "Vellore Institute of Technology, Chennai",
  dates: "Aug 2023 to May 2027",
  cgpa: "8.28",
  coursework: ["Machine Learning", "Deep Learning", "Natural Language Processing", "Computer Vision", "Data Structures and Algorithms", "Probability and Statistics", "Database Management (SQL)"],
};

export const papers = [
  {
    id: "terrain", title: "Vision-Based Terrain Analysis for Extra-terrestrial Mobility", venue: "ICRTAC'26", status: "Accepted",
    text: "Real-time terrain classification for autonomous navigation, combining YOLOv8 detection with MiDaS depth estimation on embedded edge hardware. It grew out of the rover.",
    aliases: ["terrain", "icrtac", "extra-terrestrial"], project: "rover-abhimanyu",
  },
  {
    id: "earthvision", title: "LoRA fine-tuned vision-language models for satellite imagery", venue: "CVPR EarthVision", status: "Under review",
    text: "First-author work on adapting open vision-language models to satellite images.",
    aliases: ["earthvision", "cvpr", "satellite paper"], project: "geocaption-vlm",
  },
  {
    id: "iccids", title: "Explainable remaining-useful-life prediction on NASA C-MAPSS", venue: "ICCIDS 2027", status: "Submitted",
    text: "Predicts how long a turbofan engine has left, and measures how far each explanation can be trusted.",
    aliases: ["iccids"], project: "cmapss-xai",
  },
  {
    id: "fewshot", title: "Few-Shot Learning with Explainable AI", venue: "Journal", status: "Under review",
    text: "An N-way K-shot classifier for low-data medical diagnosis that reaches 93% accuracy on hospital-sourced eye imagery, with LIME, SHAP and Grad-CAM showing the reasons.",
    aliases: ["few-shot paper", "few shot paper"], project: "explainable-few-shot",
  },
];

export const patent = {
  title: "Autonomous Patrolling Robot", status: "Published patent",
  text: "A patrolling robot that detects multiple events and raises alerts in real time.",
  url: "https://drive.google.com/file/d/16wjJ6wnEYARNlICZaoz1r9PXghKHJxno/view?usp=sharing",
};

export const awards = [
  { id: "sih", rank: "Top 5", title: "Smart India Hackathon 2025", text: "Grand Finalist. Top 5 nationally in Robotics and Drones from more than 500 teams, after a top 3 finish among nearly 800 at college level.", aliases: ["sih", "smart india hackathon"], project: "annadata" },
  { id: "robocon", rank: "AIR 1", title: "DD Robocon, Round 1", text: "All-India Rank 1 with a perfect 100 out of 100 in stage one. Two-time finalist with Technocrats Robotics.", aliases: ["robocon", "dd robocon"], project: "rover-abhimanyu" },
  { id: "irc", rank: "Top 20", title: "International Rover Challenge 2025", text: "20th worldwide from more than 100 applying teams. Two-time finalist, including IRC 2026.", aliases: ["irc", "international rover challenge", "rover challenge"], project: "rover-abhimanyu" },
  { id: "insightify", rank: "Finalist", title: "Insightify 6.0, IIM Lucknow", text: "National Finalist with team DataQuants. First nationally in round one and second in the ML case study.", aliases: ["insightify", "iim lucknow", "dataquants"], project: "craveconnect" },
];

const netacad = (id) => `https://www.netacad.com/certificates/?issuanceId=${id}`;
export const certifications = [
  { title: "Network Support and Security", by: "Cisco Networking Academy, April 2025", url: "assets/certs/cisco-network-support-and-security.pdf" },
  { title: "Getting Started with Artificial Intelligence", by: "IBM SkillsBuild", url: "https://www.credly.com/badges/b5906f0c-cf47-43d6-b7a2-404c2764666c" },
  { title: "Journey to Cloud: Envisioning Your Solution", by: "IBM SkillsBuild", url: "https://www.credly.com/badges/99224504-b9c8-48ed-8c29-57252312a6da" },
  { title: "NetAcad certificate 76222e88", by: "Cisco Networking Academy", url: netacad("76222e88-ce87-4262-9548-f1810e7c4fca") },
  { title: "NetAcad certificate a98ea392", by: "Cisco Networking Academy", url: netacad("a98ea392-e4c6-42e9-9e97-95486411a4a3") },
  { title: "NetAcad certificate 382370b7", by: "Cisco Networking Academy", url: netacad("382370b7-87a6-4075-a4c1-a7ce222be880") },
];

// Read by the assistant only. Names match project stack names, so it can say
// which projects used a skill.
export const skillGroups = [
  { name: "AI and ML", skills: ["Python", "LLMs", "RAG", "PyTorch", "LangGraph", "scikit-learn", "LangChain", "LlamaIndex", "MCP", "XGBoost", "SHAP", "LIME", "Few-shot learning", "Prompt engineering", "Hugging Face Transformers"] },
  { name: "Computer vision and edge", skills: ["Computer vision", "YOLOv8", "ResNet", "MiDaS", "OpenCV", "Edge deployment", "NVIDIA Jetson", "Object detection", "Depth estimation"] },
  { name: "Backend and data", skills: ["PostgreSQL", "FastAPI", "Flask", "SQL", "pgvector", "FAISS", "Elasticsearch", "DuckDB", "Java", "Redis", "REST APIs", "Pandas", "NumPy", "Power BI", "Microservices"] },
  { name: "Quality and cloud", skills: ["Docker", "CI", "pytest", "Playwright", "Selenium", "AWS", "Git", "Linux", "LLM-as-judge"] },
];

// Used by the assistant only. Wording follows the resume, which is the primary
// source; test/site.test.mjs keeps titles and dates in step with experience.json.
export const roles = [
  { id: "lexsi", title: "AI Agent Intern", org: "Lexsi Labs", place: "Remote", dates: "November 2026 to present", aliases: ["lexsi", "mason", "cua", "computer-use agent", "computer use agent"],
    text: "He evaluates the Mason agent against Codex and Claude in head-to-head benchmarks. He built Mason's computer-use agent, applying all five Lexsi alignment and safety tools: CircuitKIT, SafeTune, AlignTune, CuratorKIT and AuditKIT. By tuning the custom harness he raised the prompt-cache hit rate and trimmed prompts, which cut Mason's cost and improved its benchmark score." },
  { id: "iora", title: "Technical Integration Lead, AI Systems", org: "IORA", place: "Noida", dates: "November 2025 to April 2026", aliases: ["iora", "founder's office", "founders office", "integration lead"],
    text: "As founding member and project manager he took IORA DocQA to real users, owning the roadmap and AI-agent handoffs. He built its text-to-SQL path with SELECT-only validation, so counts and aggregates are computed in DuckDB. He also worked between the founders and the PCB and firmware teams on a safety-tech wearable." },
  { id: "iamai", title: "Software Testing and Product Development Intern", org: "IAMAI", place: "Delhi", dates: "May 2026 to July 2026", aliases: ["iamai", "internet and mobile association"],
    text: "He built an LLM-planned UI testing agent with Playwright and LangGraph, with step and cost budgets, a safe-action list and unattended failure triage. He also tested web applications end to end and contributed to a GIS mapping platform." },
  { id: "proeffico", title: "Deep Learning and Computer Vision Intern", org: "Proeffico Solutions", place: "Noida", dates: "May 2025 to October 2025", aliases: ["proeffico", "fire detection", "pothole"],
    text: "He raised fire detection accuracy from 57% to 86% with about 10% lower latency, using YOLO followed by a few-shot classifier. He deployed four computer vision pipelines (speed monitoring, pothole detection, fire detection and workplace safety) on NVIDIA Jetson Xavier NX at under 40 ms inference." },
];
