export const PLATFORM_ICONS = {
  Android: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#8de45c" d="M8 11 6 7a.8.8 0 0 1 1.4-.8l2.3 4a13 13 0 0 1 12.6 0l2.3-4A.8.8 0 0 1 26 7l-2 4a10 10 0 0 1 5 9H3a10 10 0 0 1 5-9Zm0 11h16v3a2 2 0 0 1-2 2h-1v3a1.5 1.5 0 0 1-3 0v-3h-2v3a1.5 1.5 0 0 1-3 0v-3h-1a2 2 0 0 1-2-2Z"/></svg>',
  Linux: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#f3f5ff" d="M16 3c-5 0-7 5-7 10 0 3-3 6-3 10 0 3 3 5 7 4l3-2 3 2c4 1 7-1 7-4 0-4-3-7-3-10 0-5-2-10-7-10Z"/><path fill="#252b42" d="M11 13c1-2 3-2 5-1 2-1 4-1 5 1l-1 4-4 2-4-2Z"/><path fill="#f3b84d" d="m16 17 3 3-3 2-3-2Z"/></svg>',
  Windows: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#28a9f4" d="M3 6.5 14 5v10H3Zm13-1.8L29 3v12H16ZM3 17h11v10L3 25.5Zm13 0h13v12l-13-1.8Z"/></svg>',
  iOS: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#d77bfa" d="M22.7 17.1c0-3 2.4-4.5 2.5-4.6a5.4 5.4 0 0 0-4.3-2.3c-1.8-.2-3.5 1-4.4 1-.9 0-2.3-1-3.8-1a5.7 5.7 0 0 0-4.8 2.9c-2.1 3.6-.5 8.8 1.5 11.7 1 1.4 2.1 3 3.6 2.9 1.4-.1 2-1 3.8-1s2.3 1 3.8 1c1.6 0 2.5-1.4 3.5-2.8a12 12 0 0 0 1.6-3.3 5.1 5.1 0 0 1-3-4.5ZM19.8 8.3A5.3 5.3 0 0 0 21 4.5a5.5 5.5 0 0 0-3.5 1.8 5 5 0 0 0-1.2 3.6 4.6 4.6 0 0 0 3.5-1.6Z"/></svg>',
  macOS: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="4" width="26" height="24" rx="6" fill="#a9d7ff"/><path fill="#eaf6ff" d="M16 4h7a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-7Z"/><path fill="#4386c9" d="M3 16h13v12H9a6 6 0 0 1-6-6Z"/><path fill="#fff" d="M10 10h2v2h-2Zm10 0h2v2h-2Zm-8 5h8v2h-8Zm-1 6h10v2H11Z"/></svg>',
};

export const CATEGORY_ICONS = {
  Development: "💻",
  Utilities: "🛠️",
  Downloads: "📥",
  "File sharing": "📡",
  Security: "🔐",
  Browsers: "🌐",
  Communication: "💬",
  Weather: "🌤️",
  Maps: "🗺️",
  Photos: "🖼️",
  Personalization: "🎨",
  Music: "🎵",
  Productivity: "📝",
  Audio: "🎙️",
  Video: "🎬",
  System: "⚙️",
};

export const platformIcon = (name) =>
  PLATFORM_ICONS[name] || '<span class="generic-platform-icon">▣</span>';
