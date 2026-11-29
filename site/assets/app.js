const state = { apps: [], category: "all", platforms: new Set() };
const $ = (id) => document.getElementById(id);
const PLATFORM_ICONS = {
 Android:'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#8de45c" d="M8 11 6 7a.8.8 0 0 1 1.4-.8l2.3 4a13 13 0 0 1 12.6 0l2.3-4A.8.8 0 0 1 26 7l-2 4a10 10 0 0 1 5 9H3a10 10 0 0 1 5-9Zm0 11h16v3a2 2 0 0 1-2 2h-1v3a1.5 1.5 0 0 1-3 0v-3h-2v3a1.5 1.5 0 0 1-3 0v-3h-1a2 2 0 0 1-2-2Z"/></svg>',
 Linux:'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#f3f5ff" d="M16 3c-5 0-7 5-7 10 0 3-3 6-3 10 0 3 3 5 7 4l3-2 3 2c4 1 7-1 7-4 0-4-3-7-3-10 0-5-2-10-7-10Z"/><path fill="#252b42" d="M11 13c1-2 3-2 5-1 2-1 4-1 5 1l-1 4-4 2-4-2Z"/><path fill="#f3b84d" d="m16 17 3 3-3 2-3-2Z"/></svg>',
 Windows:'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#28a9f4" d="M3 6.5 14 5v10H3Zm13-1.8L29 3v12H16ZM3 17h11v10L3 25.5Zm13 0h13v12l-13-1.8Z"/></svg>',
 iOS:'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#d77bfa" d="M22.7 17.1c0-3 2.4-4.5 2.5-4.6a5.4 5.4 0 0 0-4.3-2.3c-1.8-.2-3.5 1-4.4 1-.9 0-2.3-1-3.8-1a5.7 5.7 0 0 0-4.8 2.9c-2.1 3.6-.5 8.8 1.5 11.7 1 1.4 2.1 3 3.6 2.9 1.4-.1 2-1 3.8-1s2.3 1 3.8 1c1.6 0 2.5-1.4 3.5-2.8a12 12 0 0 0 1.6-3.3 5.1 5.1 0 0 1-3-4.5ZM19.8 8.3A5.3 5.3 0 0 0 21 4.5a5.5 5.5 0 0 0-3.5 1.8 5 5 0 0 0-1.2 3.6 4.6 4.6 0 0 0 3.5-1.6Z"/></svg>',
 macOS:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="4" width="26" height="24" rx="6" fill="#a9d7ff"/><path fill="#eaf6ff" d="M16 4h7a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-7Z"/><path fill="#4386c9" d="M3 16h13v12H9a6 6 0 0 1-6-6Z"/><path fill="#fff" d="M10 10h2v2h-2Zm10 0h2v2h-2Zm-8 5h8v2h-8Zm-1 6h10v2H11Z"/></svg>'
};
const CATEGORY_ICONS = {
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
const platformIcon = (name) => PLATFORM_ICONS[name] || '<span class="generic-platform-icon">▣</span>';

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "github.com" && url.pathname.includes("/releases/download/")
      ? url.href : "#";
  } catch { return "#"; }
}

function groupApps(entries) {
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

function renderIcon(app) {
  const emoji = escapeHtml(app.emoji || "📦");
  return app.logo
    ? `<img class="app-logo" src="${escapeHtml(app.logo)}" alt="" loading="lazy" data-emoji="${emoji}" onerror="this.replaceWith(document.createTextNode(this.dataset.emoji))">`
    : emoji;
}

function render() {
  const query = $("search").value.trim().toLocaleLowerCase();
  const list = state.groupedApps || [];
  const filtered = list.filter((app) => {
    const text = `${app.name} ${app.description} ${app.repository}`.toLocaleLowerCase();
    return (!query || text.includes(query))
      && (state.category === "all" || app.category === state.category)
      && (!state.platforms.size || app.variants.some((v) => state.platforms.has(v.platform)));
  });
  $("results-count").textContent = `${filtered.length} of ${list.length} apps`;
  $("catalog-total").textContent = filtered.length;
  $("apps").innerHTML = filtered.map((app, index) => `
    <article class="app-card" data-app-index="${list.indexOf(app)}" tabindex="0" role="button" aria-label="View ${escapeHtml(app.name)} details" style="--card-index:${Math.min(index, 11)}">
      <div class="card-glow"></div><div class="card-top"><span class="app-icon" aria-hidden="true">${renderIcon(app)}</span><div class="platform-pills">${app.variants.map((v) => `<span class="platform">${platformIcon(v.platform)} ${escapeHtml(v.platform)}</span>`).join("")}</div></div>
      <div class="card-title-row"><h3>${escapeHtml(app.name)}</h3><span class="card-arrow" aria-hidden="true"></span></div>
      <p class="description">${escapeHtml(app.description || "No description available.")}</p>
      <div class="card-bottom"><span class="category-tag">${escapeHtml(app.category || "Other")}</span><span class="version-tag">v${escapeHtml(app.variants[0]?.version || "—")}</span></div>
      <div class="card-hint"><span>View details & downloads</span></div>
    </article>`).join("");
  $("apps").setAttribute("aria-busy", "false");
  $("message").textContent = filtered.length ? "" : "No applications match your filters. Try another search.";
  updateFilterLabels();
}
function updateFilterLabels() {
  $("category-filter").querySelector(".filter-trigger-label").textContent = state.category === "all" ? "All categories" : state.category;
  const count = state.platforms.size;
  $("platform-filter").querySelector(".filter-trigger-label").textContent = count ? `${count} platform${count === 1 ? "" : "s"}` : "All platforms";
  $("platform-selected-count").textContent = count ? `${count} selected` : "All selected";
}
function renderFilterOptions() {
  const categories = [...new Set(state.apps.map((app) => app.category || "Other"))].sort();
  const platforms = [...new Set(state.apps.map((app) => app.platform))].sort();
  $("category-options").innerHTML = [
    `<button class="filter-option ${state.category === "all" ? "selected" : ""}" type="button" role="option" aria-selected="${state.category === "all"}" data-category="all"><span class="option-icon">▦</span><span>All categories</span><span class="option-check">✓</span></button>`,
    ...categories.map((category) => `<button class="filter-option ${state.category === category ? "selected" : ""}" type="button" role="option" aria-selected="${state.category === category}" data-category="${escapeHtml(category)}"><span class="option-icon">${CATEGORY_ICONS[category] || "◈"}</span><span>${escapeHtml(category)}</span><span class="option-check">✓</span></button>`)
  ].join("");
  $("platform-options").innerHTML = platforms.map((platform) => `<label class="platform-option"><input type="checkbox" value="${escapeHtml(platform)}" ${state.platforms.has(platform) ? "checked" : ""}><span class="platform-option-icon">${platformIcon(platform)}</span><span class="platform-option-name">${escapeHtml(platform)}</span><span class="custom-check" aria-hidden="true">✓</span></label>`).join("");
  updateFilterLabels();
}
function setDropdown(id, open) {
  const root = $(id), trigger = root.querySelector(".filter-trigger"), menu = root.querySelector(".filter-menu");
  menu.hidden = !open; trigger.setAttribute("aria-expanded", String(open)); root.classList.toggle("is-open", open);
  if (open && id === "category-filter") $("category-search").focus();
}
function closeDropdowns(except = "") {
  for (const id of ["category-filter", "platform-filter"]) if (id !== except) setDropdown(id, false);
}
function initFilters() {
  for (const id of ["category-filter", "platform-filter"]) {
    $(id).querySelector(".filter-trigger").addEventListener("click", () => {
      const open = $(id).querySelector(".filter-trigger").getAttribute("aria-expanded") === "true";
      closeDropdowns(id); setDropdown(id, !open);
    });
  }
  $("category-options").addEventListener("click", (event) => {
    const option = event.target.closest("[data-category]"); if (!option) return;
    state.category = option.dataset.category; renderFilterOptions(); render(); setDropdown("category-filter", false);
  });
  $("category-search").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLocaleLowerCase();
    $("category-options").querySelectorAll("[data-category]").forEach((option) => {
      option.hidden = !option.textContent.toLocaleLowerCase().includes(query);
    });
  });
  $("platform-options").addEventListener("change", (event) => {
    const input = event.target.closest('input[type="checkbox"]'); if (!input) return;
    if (input.checked) state.platforms.add(input.value); else state.platforms.delete(input.value);
    updateFilterLabels(); render();
  });
  $("reset-filters").addEventListener("click", () => {
    state.category = "all"; state.platforms.clear(); $("search").value = ""; $("category-search").value = "";
    renderFilterOptions(); render(); closeDropdowns();
  });
  document.addEventListener("click", (event) => { if (!event.target.closest(".filter-dropdown")) closeDropdowns(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeDropdowns(); });
}

function openDetails(app) {
  if (!app) return;
  const variants = Array.isArray(app.variants) ? app.variants : [app];
  const repository = typeof app.repository === "string" && /^[\w.-]+\/[\w.-]+$/.test(app.repository) ? app.repository : "";
  const totalFiles = variants.reduce((sum, v) => sum + (Array.isArray(v.downloads) ? v.downloads.length : 0), 0);
  $("dialog-content").innerHTML = `
    <div class="modal-layout">
      <aside class="modal-sidebar">
        <div class="dialog-app-icon">${renderIcon(app)}</div>
        <h2 id="dialog-title">${escapeHtml(app.name)}</h2>
        <p class="dialog-description">${escapeHtml(app.description || "No description available.")}</p>
        <div class="modal-badges">
          <div class="modal-badge"><span>${CATEGORY_ICONS[app.category] || "📦"}</span><span>${escapeHtml(app.category || "Other")}</span></div>
          <div class="modal-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg><span>${variants.length} platform${variants.length === 1 ? "" : "s"}</span></div>
          ${repository ? `<a class="modal-badge modal-badge-link" href="https://github.com/${escapeHtml(repository)}" target="_blank" rel="noopener noreferrer"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg><span>GitHub Repository</span></a>` : ""}
        </div>
      </aside>
      <div class="modal-main">
        <div class="modal-main-header">
          <div>
            <h3>Available Downloads</h3>
            <span class="modal-subtitle">${totalFiles} file${totalFiles === 1 ? "" : "s"} across ${variants.length} platform${variants.length === 1 ? "" : "s"}</span>
          </div>
          <label class="modal-search">
            <input id="dialog-search" type="search" placeholder="Search downloads..." autocomplete="off">
          </label>
        </div>
        <div class="dialog-variants" id="dialog-variants">${variants.map((variant, idx) => {
          const downloads = Array.isArray(variant.downloads) ? variant.downloads : [];
          const pClass = `platform-${variant.platform.toLowerCase()}`;
          return `
            <details class="variant-accordion ${pClass}" ${idx < 2 ? "open" : ""}>
              <summary class="variant-summary">
                <span class="variant-title">${platformIcon(variant.platform)} <strong>${escapeHtml(variant.platform)}</strong></span>
                <span class="variant-right">
                  <span class="variant-version">v${escapeHtml(variant.version || "—")}</span>
                  <span class="variant-chevron" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
                </span>
              </summary>
              <div class="dialog-downloads">${downloads.map((asset) => {
                const url = safeUrl(asset.url);
                if (url === "#") {
                  return `<div class="dialog-download unavailable"><span class="dialog-file-name">${escapeHtml(asset.name)}</span><small>Unavailable</small></div>`;
                }
                return `
                  <div class="dialog-download" data-file-name="${escapeHtml(asset.name.toLowerCase())}">
                    <span class="dl-icon" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></span>
                    <span class="dialog-file-name">${escapeHtml(asset.name)}</span>
                    <button type="button" class="copy-link-btn" data-copy-url="${escapeHtml(url)}" title="Copy download link" aria-label="Copy download link">⧉</button>
                    <a class="dl-btn" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">⇩ Download</a>
                  </div>`;
              }).join("") || '<p class="dialog-empty">No published downloads for this platform yet.</p>'}</div>
            </details>`;
        }).join("")}</div>
      </div>
    </div>`;

  const searchInput = $("dialog-search");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      $("dialog-variants").querySelectorAll(".dialog-download[data-file-name]").forEach((row) => {
        row.hidden = Boolean(q && !row.dataset.fileName.includes(q));
      });
    });
  }
  $("dialog-variants").querySelectorAll(".copy-link-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyUrl);
        btn.textContent = "✓";
        setTimeout(() => { btn.textContent = "⧉"; }, 1200);
      } catch {
        btn.textContent = "!";
      }
    });
  });

  if (!$("app-dialog").open) $("app-dialog").showModal();
}

function initInteractions() {
  const cards = $("apps");
  cards.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    const card = event.target.closest(".app-card");
    if (card) openDetails(state.groupedApps[Number(card.dataset.appIndex)]);
  });
  cards.addEventListener("keydown", (event) => {
    if ((event.key !== "Enter" && event.key !== " ") || !event.target.matches(".app-card")) return;
    event.preventDefault();
    openDetails(state.groupedApps[Number(event.target.dataset.appIndex)]);
  });
  const dialog = $("app-dialog");
  document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      event.preventDefault(); $("search").focus();
    }
  });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cards.addEventListener("pointermove", (event) => {
      const card = event.target.closest(".app-card");
      if (!card) return;
      const rect = card.getBoundingClientRect(), x = event.clientX - rect.left, y = event.clientY - rect.top;
      card.style.setProperty("--pointer-x", `${x}px`);
      card.style.setProperty("--pointer-y", `${y}px`);
      card.style.setProperty("--tilt-y", `${(((x / rect.width) - .5) * 5).toFixed(2)}deg`);
      card.style.setProperty("--tilt-x", `${(((.5 - y / rect.height)) * 5).toFixed(2)}deg`);
    });
    cards.addEventListener("pointerout", (event) => {
      const card = event.target.closest(".app-card");
      if (card && !card.contains(event.relatedTarget)) {
        card.style.setProperty("--tilt-x", "0deg"); card.style.setProperty("--tilt-y", "0deg");
      }
    });
  }
  const themeToggle = $("theme-toggle");
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") document.documentElement.dataset.theme = stored;
  } catch { /* Storage may be unavailable. */ }
  const syncThemeButton = () => {
    const light = document.documentElement.dataset.theme === "light";
    themeToggle.textContent = light ? "☾" : "☼";
    themeToggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  syncThemeButton();
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* Theme remains active for this view. */ }
    syncThemeButton();
  });
}

async function init() {
  try {
    const response = await fetch("data/apps.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    state.apps = await response.json();
    if (!Array.isArray(state.apps)) throw new Error("Catalog format is invalid");
    state.groupedApps = groupApps(state.apps);
    const categoryEl = $("category");
    if (categoryEl) {
      for (const item of [...new Set(state.apps.map((app) => app.category))].sort()) categoryEl.add(new Option(item, item));
    }
    const platformOrder = ["Android", "Linux", "Windows", "iOS", "macOS"];
    const platformStatsEl = $("platform-stats");
    if (platformStatsEl) {
      for (const item of [...new Set(state.apps.map((app) => app.platform))].sort((a, b) => platformOrder.indexOf(a) - platformOrder.indexOf(b))) {
        const count = new Set(state.apps.filter((app) => app.platform === item).map((app) => app.name)).size;
        const stat = document.createElement("div"); stat.className = "platform-stat-item";
        stat.innerHTML = `<span class="p-icon">${platformIcon(item)}</span><div class="p-info"><strong>${count}</strong><span>${escapeHtml(item)}</span></div>`;
        platformStatsEl.append(stat);
      }
    }
    if (typeof renderFilterOptions === "function") renderFilterOptions();
    if (typeof initFilters === "function") initFilters();
    const totalCountEl = $("total-count");
    if (totalCountEl) totalCountEl.textContent = new Set(state.apps.map((app) => app.name)).size;
    render();
  } catch (error) {
    const appsEl = $("apps");
    if (appsEl) appsEl.setAttribute("aria-busy", "false");
    const resultsCountEl = $("results-count");
    if (resultsCountEl) resultsCountEl.textContent = "Catalog unavailable";
    const msgEl = $("message");
    if (msgEl) msgEl.textContent = `${error.message}. Please try again later.`;
  }
}
$("search").addEventListener("input", render);
initInteractions();
init();
