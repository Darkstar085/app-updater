export const $ = (id) => document.getElementById(id);

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

export function safeUrl(value) {
  try {
    const url = new URL(String(value ?? ""), window.location.href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
  } catch {
    return "#";
  }
}

export function groupApps(entries) {
  const map = new Map();
  for (const entry of entries) {
    let group = map.get(entry.name);
    if (!group) {
      group = {
        name: entry.name,
        emoji: entry.emoji,
        logo: entry.logo,
        description: entry.description,
        category: entry.category,
        repository: entry.repository,
        variants: [],
      };
      map.set(entry.name, group);
    }
    group.variants.push(entry);
  }
  return [...map.values()];
}

export function renderIcon(app) {
  const emoji = escapeHtml(app.emoji || "📦");
  return app.logo
    ? `<img class="app-logo" src="${escapeHtml(app.logo)}" alt="" loading="lazy" data-emoji="${emoji}" onerror="this.replaceWith(document.createTextNode(this.dataset.emoji))">`
    : emoji;
}
