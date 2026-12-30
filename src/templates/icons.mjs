// All artwork is drawn for this site: Apple's and KDE's own icons are protected.
// Glyphs are 24px line drawings that take the text colour; each desktop's
// stylesheet decides what kind of tile they sit on.
const GLYPHS = {
  folder: `<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4.6l2 2.2h8.4A1.5 1.5 0 0 1 21 9.7v8.8a1.5 1.5 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18.500z"/>`,
  briefcase: `<path d="M3.500 8h17v11.500h-17zM9 8V5h6v3M3.500 13h17M12 12v2.500"/>`,
  chart: `<path d="M5 20v-8M12 20V4M19 20v-5.500"/>`,
  trophy: `<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0zM7.500 5.500h-3.500c0 3 1.300 4.700 3.800 5M16.500 5.500H20c0 3-1.300 4.700-3.800 5M12 14v3.500M8.500 20h7"/>`,
  book: `<path d="M12 6.500C10 5 7 4.500 3.500 4.700v13.600c3.500-.2 6.500.3 8.500 1.700 2-1.400 5-1.900 8.500-1.700V4.700C17 4.500 14 5 12 6.500zM12 6.500V20"/>`,
  cap: `<path d="M12 5 2.500 9.500 12 14l9.500-4.500zM6.500 11.700V16c1.500 1.600 3.400 2.300 5.500 2.300s4-.7 5.500-2.300v-4.300M21.500 9.500V15"/>`,
  person: `<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.6-3.600 3.600-5.500 7.500-5.500s6.900 1.900 7.500 5.500"/>`,
  mail: `<path d="M3 5.500h18v13H3zM3.500 6 12 13l8.500-7"/>`,
  chat: `<path d="M4 4.500h16v11.500h-8.500L7 20v-4H4zM8 8.700h8M8 12h5"/>`,
  phone: `<path d="M7 3h10v18H7zM10.500 18h3"/>`,
  page: `<path d="M6 3h8l4.500 4.500V21H6zM14 3v4.500h4.500M9 12h6M9 15.500h6"/>`,
  agents: `<circle cx="12" cy="5.500" r="2.500"/><circle cx="5.500" cy="17.500" r="2.500"/><circle cx="18.500" cy="17.500" r="2.500"/><path d="M10.800 7.800 6.700 15.200M13.200 7.800l4.100 7.400M8 17.500h8"/>`,
  ai: `<path d="M4 5h16M4 10h7M4 15h5"/><circle cx="15" cy="14.500" r="4"/><path d="m18 17.500 3 3"/>`,
  ml: `<path d="M4 4v16h16M7 16c5 0 5-9 12-9.500"/><circle cx="9" cy="10" r=".8"/><circle cx="15.500" cy="14.500" r=".8"/>`,
  dl: `<path d="m12 3.500 8.500 4.500-8.500 4.500L3.500 8zM3.500 12.200l8.500 4.500 8.500-4.500M3.500 16.200l8.500 4.500 8.500-4.500"/>`,
  web: `<path d="M3 5h18v14H3zM3 9.500h18M6 7.300h.01M8.500 7.300h.01"/>`,
  robotics: `<circle cx="6" cy="17" r="2.800"/><circle cx="18" cy="17" r="2.800"/><path d="M8.800 17h6.400M5 14.300 7 10h9l2.500 4.300M12 10V5.500h4.500"/>`,
  applied: `<path d="M13 3 5.500 13.500H12L11 21l7.500-10.500H12z"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>`,
  moon: `<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>`,
  close: `<path d="m6 6 12 12M18 6 6 18"/>`, min: `<path d="M5 12h14"/>`, max: `<path d="m5 15 7-7 7 7"/>`, plus: `<path d="M12 5v14M5 12h14"/>`,
  home: `<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>`,
  back: `<path d="m15 5-7 7 7 7"/>`, next: `<path d="m9 5 7 7-7 7"/>`,
  grid: `<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>`, list: `<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>`,
  bell: `<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/>`, "bell-off": `<path d="M6 17v-6c0-1 .2-1.800.6-2.600M9.500 5.500A6 6 0 0 1 18 11v4M16.500 18.500h-12L6 17M10 21h4M4 4l16 16"/>`,
  menu: `<path d="M5 7.5h14M5 12h14M5 16.500h14"/>`, search: `<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5.500 5.500"/>`,
  terminal: `<path d="M3 5h18v14H3zM6.500 9l3 3-3 3M12 15h4.500"/>`,
  desktop: `<path d="M3 4.500h18v12H3zM9 20h6M12 16.500V20"/>`,
};
const BRAND = {
  github: `<path fill="currentColor" stroke="none" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>`,
  linkedin: `<path fill="currentColor" stroke="none" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>`,
};
export const glyph = (name, cls = "g") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[name] || BRAND[name]}</svg>`;

// The cricket ball is the mark of the whole site: menu button, launcher, splash.
export const ball = `<svg class="ballmark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M9.300 1.800c2.900 6.500 2.900 13.900 0 20.400M14.700 1.800c-2.900 6.500-2.900 13.900 0 20.400"/><path class="seam" d="M12 1.200v21.600"/></svg>`;

export const appTile = (a) => `<span class="tile" style="--c1:${a.colors[0]};--c2:${a.colors[1]}">${glyph(a.icon)}</span>`;
export const linkTile = (name) => `<span class="tile tile-${name}">${glyph(name)}</span>`;
export const folder = (name) => `<span class="folder"><svg viewBox="0 0 64 52" aria-hidden="true"><path class="f-back" d="M4 6a4 4 0 0 1 4-4h14.500a4 4 0 0 1 2.900 1.200L30 8h26a4 4 0 0 1 4 4v32H4z"/><path class="f-front" d="M4 17a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/></svg>${glyph(name)}</span>`;
export const file = (kind, name) => `<span class="doc doc-${kind}"><svg viewBox="0 0 48 60" aria-hidden="true"><path class="d-page" d="M3 5a4 4 0 0 1 4-4h25l13 13v41a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path class="d-fold" d="M32 1v9a4 4 0 0 0 4 4h9z"/></svg>${glyph(name)}</span>`;
export const iconFor = (a) => (a.desktop === "folder" ? folder(a.icon) : appTile(a));
