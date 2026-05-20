// ---------- Continent mapping ----------
// Each ISO-2 country code → continent code.
const CONTINENT_BY_CODE = {
  // Africa
  DZ: "AF", AO: "AF", BJ: "AF", BW: "AF", BF: "AF", BI: "AF",
  CM: "AF", CV: "AF", CF: "AF", TD: "AF", KM: "AF", CG: "AF", CD: "AF",
  CI: "AF", DJ: "AF", EG: "AF", GQ: "AF", ER: "AF", SZ: "AF", ET: "AF",
  GA: "AF", GM: "AF", GH: "AF", GN: "AF", GW: "AF", KE: "AF", LS: "AF",
  LR: "AF", LY: "AF", MG: "AF", MW: "AF", ML: "AF", MR: "AF", MU: "AF",
  MA: "AF", MZ: "AF", NA: "AF", NE: "AF", NG: "AF", RW: "AF", ST: "AF",
  SN: "AF", SC: "AF", SL: "AF", SO: "AF", ZA: "AF", SS: "AF", SD: "AF",
  TZ: "AF", TG: "AF", TN: "AF", UG: "AF", EH: "AF", ZM: "AF", ZW: "AF",

  // Europe
  AL: "EU", AD: "EU", AT: "EU", BY: "EU", BE: "EU", BA: "EU",
  BG: "EU", HR: "EU", CY: "EU", CZ: "EU", DK: "EU", EE: "EU",
  FI: "EU", FR: "EU", DE: "EU", GR: "EU", HU: "EU", IS: "EU",
  IE: "EU", IT: "EU", XK: "EU", LV: "EU", LI: "EU", LT: "EU",
  LU: "EU", MT: "EU", MD: "EU", MC: "EU", ME: "EU", NL: "EU",
  MK: "EU", NO: "EU", PL: "EU", PT: "EU", RO: "EU", RU: "EU",
  SM: "EU", RS: "EU", SK: "EU", SI: "EU", ES: "EU", SE: "EU",
  CH: "EU", UA: "EU", GB: "EU", VA: "EU",

  // Asia
  AF: "AS", AM: "AS", AZ: "AS", BH: "AS", BD: "AS", BT: "AS",
  BN: "AS", KH: "AS", CN: "AS", GE: "AS", IN: "AS", ID: "AS",
  IR: "AS", IQ: "AS", IL: "AS", JP: "AS", JO: "AS", KZ: "AS",
  KW: "AS", KG: "AS", LA: "AS", LB: "AS", MY: "AS", MV: "AS",
  MN: "AS", MM: "AS", NP: "AS", KP: "AS", OM: "AS", PK: "AS",
  PS: "AS", PH: "AS", QA: "AS", SA: "AS", SG: "AS", KR: "AS",
  LK: "AS", SY: "AS", TW: "AS", TJ: "AS", TH: "AS", TL: "AS",
  TR: "AS", TM: "AS", AE: "AS", UZ: "AS", VN: "AS", YE: "AS",
  HK: "AS", MO: "AS",

  // North America
  AG: "NA", BS: "NA", BB: "NA", BZ: "NA", CA: "NA", CR: "NA",
  CU: "NA", DM: "NA", DO: "NA", SV: "NA", GD: "NA", GT: "NA",
  HT: "NA", HN: "NA", JM: "NA", MX: "NA", NI: "NA", PA: "NA",
  KN: "NA", LC: "NA", VC: "NA", TT: "NA", US: "NA", GL: "NA",
  PR: "NA",

  // South America
  AR: "SA", BO: "SA", BR: "SA", CL: "SA", CO: "SA", EC: "SA",
  GY: "SA", PY: "SA", PE: "SA", SR: "SA", UY: "SA", VE: "SA",
  GF: "SA", FK: "SA",

  // Oceania
  AU: "OC", FJ: "OC", KI: "OC", MH: "OC", FM: "OC", NR: "OC",
  NZ: "OC", PW: "OC", PG: "OC", WS: "OC", SB: "OC", TO: "OC",
  TV: "OC", VU: "OC", NC: "OC", PF: "OC",

  // Antarctica
  AQ: "AN",
};

const CONTINENT_META = {
  AF: { name: "Africa", hue: 30, sat: 75, light: 58 },
  EU: { name: "Europe", hue: 220, sat: 75, light: 58 },
  AS: { name: "Asia", hue: 50, sat: 80, light: 55 },
  NA: { name: "North America", hue: 145, sat: 65, light: 50 },
  SA: { name: "South America", hue: 320, sat: 70, light: 60 },
  OC: { name: "Oceania", hue: 280, sat: 65, light: 62 },
  AN: { name: "Antarctica", hue: 195, sat: 50, light: 70 },
};

const DEFAULT_FILL = "#334155";

// Deterministic hash for a country code → small integer.
function hashCode(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// Each country gets a unique shade that still reads as its continent's color.
function getCountryColor(code) {
  const continent = CONTINENT_BY_CODE[code] || "EU";
  const meta = CONTINENT_META[continent];
  const h = hashCode(code);
  const hueOffset = (h % 25) - 12;          // ±12 around the continent base
  const lightOffset = ((h >> 5) % 18) - 8;  // ±8 lightness wiggle
  const satOffset = ((h >> 10) % 14) - 6;   // ±6 saturation wiggle
  return `hsl(${meta.hue + hueOffset}, ${meta.sat + satOffset}%, ${meta.light + lightOffset}%)`;
}

// ---------- Persistence ----------
const STORAGE_KEY = "scratch-off-map.visited";
let visited = new Set(loadVisited());

function loadVisited() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveVisited() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...visited]));
}

// ---------- Map ----------
const map = new jsVectorMap({
  selector: "#map",
  map: "world",
  backgroundColor: "transparent",
  zoomOnScroll: true,
  zoomButtons: true,
  regionStyle: {
    initial: {
      fill: DEFAULT_FILL,
      stroke: "#0f172a",
      strokeWidth: 0.5,
      fillOpacity: 1,
    },
    hover: {
      fillOpacity: 0.6,
      cursor: "pointer",
    },
  },
  onRegionClick: (event, code) => {
    toggleCountry(code);
  },
  onRegionTooltipShow: (event, tooltip, code) => {
    const continent = CONTINENT_BY_CODE[code];
    const continentName = continent ? CONTINENT_META[continent].name : "";
    const status = visited.has(code) ? "✓ Visited" : "Click to mark visited";
    const original = tooltip.text();
    const suffix = continentName ? ` · ${continentName}` : "";
    tooltip.text(`${original}${suffix} — ${status}`, true);
  },
});

// Find the raw <path> SVG node for a given country code, no matter how
// jsvectormap nests it internally.
function getRegionNode(code) {
  const region = map.regions[code];
  if (region?.element) {
    const el = region.element;
    if (el.shape && el.shape.node) return el.shape.node;
    if (el.node) return el.node;
    if (el.shape && el.shape.nodeName) return el.shape;
  }
  return document.querySelector(`#map svg path[data-code="${code}"]`);
}

function applyCountryFill(code, isVisited) {
  const color = isVisited ? getCountryColor(code) : DEFAULT_FILL;
  // 1. Update the library's stored initial style so hover-out keeps the color
  const initial = map.regions[code]?.element?.style?.initial;
  if (initial) initial.fill = color;
  // 2. Paint the SVG node immediately
  const node = getRegionNode(code);
  if (node) node.setAttribute("fill", color);
}

function paintAllVisited() {
  for (const code of visited) {
    applyCountryFill(code, true);
  }
}

function toggleCountry(code) {
  // Only toggle codes that actually exist on the map.
  if (!map.regions[code]) return;
  if (visited.has(code)) {
    visited.delete(code);
    applyCountryFill(code, false);
  } else {
    visited.add(code);
    applyCountryFill(code, true);
  }
  saveVisited();
  refreshUI();
}

// ---------- UI ----------
const visitedCountEl = document.getElementById("visited-count");
const remainingCountEl = document.getElementById("remaining-count");
const percentEl = document.getElementById("percent");
const listEl = document.getElementById("visited-list");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");

function getCountryName(code) {
  return map.regions[code]?.config?.name || code;
}

function refreshUI() {
  const total = Object.keys(map.regions || {}).length;
  const count = visited.size;
  const remaining = Math.max(total - count, 0);
  const percent = total ? Math.round((count / total) * 100) : 0;

  visitedCountEl.textContent = count;
  remainingCountEl.textContent = remaining;
  percentEl.textContent = `${percent}%`;

  renderVisitedList();
}

function renderVisitedList() {
  listEl.innerHTML = "";
  if (visited.size === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No country yet. Start clicking!";
    listEl.appendChild(li);
    return;
  }

  // Group by continent
  const groups = {};
  for (const code of visited) {
    const continent = CONTINENT_BY_CODE[code] || "EU";
    (groups[continent] ??= []).push({ code, name: getCountryName(code) });
  }
  const continentOrder = ["EU", "AF", "AS", "NA", "SA", "OC", "AN"];
  for (const cont of continentOrder) {
    if (!groups[cont]) continue;
    const header = document.createElement("li");
    header.className = "group-header";
    header.textContent = CONTINENT_META[cont].name;
    listEl.appendChild(header);

    groups[cont]
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach(({ code, name }) => {
        const li = document.createElement("li");
        const dot = document.createElement("span");
        dot.className = "dot";
        dot.style.background = getCountryColor(code);
        const label = document.createElement("span");
        label.className = "name";
        label.textContent = name;
        const remove = document.createElement("button");
        remove.className = "remove";
        remove.textContent = "×";
        remove.title = `Remove ${name}`;
        remove.onclick = () => toggleCountry(code);
        li.append(dot, label, remove);
        listEl.appendChild(li);
      });
  }
}

// ---------- Search ----------
searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = "";
  if (!query) {
    searchResults.classList.remove("open");
    return;
  }
  const matches = Object.entries(map.regions || {})
    .map(([code, r]) => ({ code, name: r.config?.name || code }))
    .filter(({ name }) => name.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 8);

  if (matches.length === 0) {
    const li = document.createElement("li");
    li.className = "no-result";
    li.textContent = "No country matches.";
    searchResults.appendChild(li);
  } else {
    for (const { code, name } of matches) {
      const li = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = getCountryColor(code);
      const label = document.createElement("span");
      label.className = "name";
      label.textContent = name;
      const status = document.createElement("span");
      status.className = "status";
      status.textContent = visited.has(code) ? "remove" : "add";
      li.append(dot, label, status);
      li.onclick = () => {
        toggleCountry(code);
        searchInput.value = "";
        searchResults.innerHTML = "";
        searchResults.classList.remove("open");
      };
      searchResults.appendChild(li);
    }
  }
  searchResults.classList.add("open");
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search")) {
    searchResults.classList.remove("open");
  }
});

// ---------- Actions ----------
document.getElementById("reset-btn").addEventListener("click", () => {
  if (visited.size === 0) return;
  if (!confirm("Reset all visited countries? This cannot be undone.")) return;
  const toReset = [...visited];
  visited.clear();
  for (const code of toReset) applyCountryFill(code, false);
  saveVisited();
  refreshUI();
});

document.getElementById("export-btn").addEventListener("click", exportPDF);

async function exportPDF() {
  const btn = document.getElementById("export-btn");
  const area = document.getElementById("capture-area");
  const meta = document.getElementById("print-meta");

  const total = Object.keys(map.regions || {}).length;
  const date = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  meta.textContent = `${visited.size} of ${total} countries visited — exported ${date}`;

  btn.disabled = true;
  btn.textContent = "Generating PDF…";
  document.body.classList.add("exporting");

  try {
    await new Promise((r) => setTimeout(r, 200));

    const canvas = await html2canvas(area, {
      backgroundColor: "#0f172a",
      scale: 2,
      useCORS: true,
      logging: false,
    });
    const imgData = canvas.toDataURL("image/png");

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 8;
    const maxW = pageW - margin * 2;
    const maxH = pageH - margin * 2;

    const ratio = canvas.width / canvas.height;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    const x = (pageW - w) / 2;
    const y = (pageH - h) / 2;

    pdf.setFillColor(15, 23, 42);
    pdf.rect(0, 0, pageW, pageH, "F");
    pdf.addImage(imgData, "PNG", x, y, w, h);
    pdf.save(`scratch-off-map-${new Date().toISOString().slice(0, 10)}.pdf`);
  } catch (err) {
    console.error(err);
    alert("Sorry, PDF export failed. Check the console for details.");
  } finally {
    document.body.classList.remove("exporting");
    btn.disabled = false;
    btn.textContent = "📄 Export as PDF";
  }
}

// ---------- Boot ----------
requestAnimationFrame(() => {
  paintAllVisited();
  refreshUI();
});
