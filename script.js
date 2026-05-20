// ---------- State ----------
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
const COLORS = {
  visited: "#f472b6",
  notVisited: "#334155",
  hover: "#ec4899",
};

const map = new jsVectorMap({
  selector: "#map",
  map: "world",
  backgroundColor: "transparent",
  zoomOnScroll: true,
  zoomButtons: true,
  regionStyle: {
    initial: {
      fill: COLORS.notVisited,
      stroke: "#0f172a",
      strokeWidth: 0.5,
    },
    hover: {
      fill: COLORS.hover,
      fillOpacity: 0.85,
      cursor: "pointer",
    },
    selected: {
      fill: COLORS.visited,
    },
  },
  selectedRegions: [...visited],
  onRegionClick: (event, code) => {
    if (visited.has(code)) {
      visited.delete(code);
    } else {
      visited.add(code);
    }
    saveVisited();
    refreshUI();
  },
  onRegionTooltipShow: (event, tooltip, code) => {
    const status = visited.has(code) ? "✓ Visited" : "Click to mark as visited";
    tooltip.text(`${tooltip.text()} — ${status}`, true);
  },
});

// ---------- UI ----------
const visitedCountEl = document.getElementById("visited-count");
const remainingCountEl = document.getElementById("remaining-count");
const percentEl = document.getElementById("percent");
const listEl = document.getElementById("visited-list");

function getAllRegions() {
  // jsvectormap stores region names in map.regions[code].config.name
  return map.regions || {};
}

function getCountryName(code) {
  const region = getAllRegions()[code];
  return region?.config?.name || code;
}

function refreshUI() {
  const regions = getAllRegions();
  const total = Object.keys(regions).length;
  const count = visited.size;
  const remaining = Math.max(total - count, 0);
  const percent = total ? Math.round((count / total) * 100) : 0;

  visitedCountEl.textContent = count;
  remainingCountEl.textContent = remaining;
  percentEl.textContent = `${percent}%`;

  // Update selected regions on map
  map.clearSelectedRegions();
  if (count > 0) {
    map.setSelected("regions", [...visited]);
  }

  // Rebuild list, sorted alphabetically
  listEl.innerHTML = "";
  if (count === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No country yet. Start clicking!";
    listEl.appendChild(li);
    return;
  }

  const sorted = [...visited]
    .map((code) => ({ code, name: getCountryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const { code, name } of sorted) {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name;
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.textContent = "×";
    remove.title = `Remove ${name}`;
    remove.onclick = () => {
      visited.delete(code);
      saveVisited();
      refreshUI();
    };
    li.append(label, remove);
    listEl.appendChild(li);
  }
}

// ---------- Actions ----------
document.getElementById("reset-btn").addEventListener("click", () => {
  if (visited.size === 0) return;
  if (!confirm("Reset all visited countries? This cannot be undone.")) return;
  visited.clear();
  saveVisited();
  refreshUI();
});

document.getElementById("export-btn").addEventListener("click", exportPDF);

async function exportPDF() {
  const btn = document.getElementById("export-btn");
  const area = document.getElementById("capture-area");
  const meta = document.getElementById("print-meta");

  const total = Object.keys(getAllRegions()).length;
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
    // Force a redraw so the printed header is in view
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
// jsvectormap finishes rendering synchronously, but give the DOM one tick
// so country names from world.js are attached before we read them.
requestAnimationFrame(refreshUI);
