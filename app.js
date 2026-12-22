const DEFAULT_BIDS = [
  { id: 1, title: "UP District Election Webcasting", portal: "GeM", model: "QCBS", value: 85.0, cost: 68.0, compliance: true, status: "Submitted" },
  { id: 2, title: "Punjab Exam Centre CCTV Setup", portal: "CPPP", model: "L1", value: 42.5, cost: 36.0, compliance: true, status: "Under Eval" },
  { id: 3, title: "Uttarakhand Safe City Command", portal: "State Portal", model: "QCBS", value: 120.0, cost: 98.4, compliance: false, status: "Draft" },
  { id: 4, title: "BharatNet Field Managed Ops", portal: "CPPP", model: "L1", value: 64.0, cost: 52.5, compliance: true, status: "Won" }
];

const DEFAULT_BOOTHS = [
  { id: "UP-LKO-001", district: "Lucknow", kit: "Installed", stream: "Live", uptime: 99.8, operator: "Amit Verma" },
  { id: "UP-VNS-014", district: "Varanasi", kit: "Installed", stream: "Live", uptime: 99.4, operator: "Riya Singh" },
  { id: "PB-LDH-008", district: "Ludhiana", kit: "Installed", stream: "Offline", uptime: 92.1, operator: "Harpreet Gill" },
  { id: "UK-DDN-005", district: "Dehradun", kit: "Dispatched", stream: "Maintenance", uptime: 97.6, operator: "Nitin Rawat" }
];

const DEFAULT_INCIDENTS = [
  "PB-LDH-008 (Ludhiana): 4G bonding link drop reported; escalated to field coordinator."
];

let bids = JSON.parse(localStorage.getItem("b2g_bids") || "null") || [...DEFAULT_BIDS];
let booths = JSON.parse(localStorage.getItem("b2g_booths") || "null") || [...DEFAULT_BOOTHS];
let incidents = JSON.parse(localStorage.getItem("b2g_incidents") || "null") || [...DEFAULT_INCIDENTS];

function save() {
  localStorage.setItem("b2g_bids", JSON.stringify(bids));
  localStorage.setItem("b2g_booths", JSON.stringify(booths));
  localStorage.setItem("b2g_incidents", JSON.stringify(incidents));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function statusPill(val) {
  if (val === "Won" || val === "Live" || val === "Yes") return `<span class="pill pill-green">${escapeHtml(val)}</span>`;
  if (val === "Offline" || val === "Pending") return `<span class="pill pill-red">${escapeHtml(val)}</span>`;
  if (val === "Submitted" || val === "Under Eval") return `<span class="pill pill-blue">${escapeHtml(val)}</span>`;
  return `<span class="pill pill-amber">${escapeHtml(val)}</span>`;
}

function renderBids() {
  const q = document.getElementById("bidSearch").value.trim().toLowerCase();
  const filtered = bids.filter((b) => (b.title + " " + b.portal + " " + b.model).toLowerCase().includes(q));
  const tbody = document.getElementById("bidsBody");
  tbody.innerHTML = filtered.map((b) => {
    const margin = b.value > 0 ? (((b.value - b.cost) / b.value) * 100).toFixed(1) : "0.0";
    return `
      <tr>
        <td><strong>${escapeHtml(b.title)}</strong></td>
        <td>${escapeHtml(b.portal)}</td>
        <td>${escapeHtml(b.model)}</td>
        <td>${Number(b.value).toFixed(1)}</td>
        <td>${Number(b.cost).toFixed(1)}</td>
        <td>${margin}%</td>
        <td><button class="btn btn-sm btn-outline" onclick="toggleCompliance(${b.id})">${statusPill(b.compliance ? "Yes" : "Pending")}</button></td>
        <td>${statusPill(b.status)}</td>
        <td><button class="btn btn-sm btn-danger" onclick="deleteBid(${b.id})">Delete</button></td>
      </tr>
    `;
  }).join("");

  const totalVal = bids.reduce((s, b) => s + Number(b.value), 0);
  const avgMargin = bids.length
    ? bids.reduce((s, b) => s + (b.value > 0 ? ((b.value - b.cost) / b.value) * 100 : 0), 0) / bids.length
    : 0;
  const compliant = bids.filter((b) => b.compliance).length;

  document.getElementById("kpiTotalBids").textContent = bids.length;
  document.getElementById("kpiPipeline").textContent = totalVal.toFixed(1);
  document.getElementById("kpiAvgMargin").textContent = avgMargin.toFixed(1) + "%";
  document.getElementById("kpiCompliant").textContent = `${compliant} / ${bids.length}`;
}

function toggleCompliance(id) {
  bids = bids.map((b) => (b.id === id ? { ...b, compliance: !b.compliance } : b));
  save();
  renderBids();
}

function deleteBid(id) {
  bids = bids.filter((b) => b.id !== id);
  save();
  renderBids();
}

function calculateQCBS() {
  const tw = Math.min(90, Math.max(10, Number(document.getElementById("techWeight").value) || 70));
  const fw = 100 - tw;
  const rows = Array.from(document.querySelectorAll("#qcbsBody tr"));
  const data = rows.map((tr) => ({
    tr,
    name: tr.querySelector(".q-name").value.trim() || "Bidder",
    tech: Math.min(100, Math.max(0, Number(tr.querySelector(".q-tech").value) || 0)),
    price: Math.max(0.1, Number(tr.querySelector(".q-price").value) || 1)
  }));

  const lowestPrice = Math.min(...data.map((d) => d.price));
  data.forEach((d) => {
    d.fscore = (lowestPrice / d.price) * 100;
    d.combined = (d.tech * (tw / 100)) + (d.fscore * (fw / 100));
  });

  const sortedByQcbs = [...data].sort((a, b) => b.combined - a.combined);
  const sortedByL1 = [...data].sort((a, b) => a.price - b.price);

  data.forEach((d) => {
    const rank = sortedByQcbs.findIndex((x) => x === d) + 1;
    d.tr.querySelector(".q-fscore").textContent = d.fscore.toFixed(1);
    d.tr.querySelector(".q-cscore").textContent = d.combined.toFixed(2);
    d.tr.querySelector(".q-rank").innerHTML = rank === 1 ? statusPill("Yes").replace("Yes", "Rank 1") : `Rank ${rank}`;
  });

  document.getElementById("qcbsSummary").innerHTML =
    `<strong>L1 Winner (Lowest Cost):</strong> ${escapeHtml(sortedByL1[0].name)} (&#8377;${sortedByL1[0].price.toFixed(1)}L) &nbsp;|&nbsp; ` +
    `<strong>QCBS Winner (${tw}:${fw}):</strong> ${escapeHtml(sortedByQcbs[0].name)} (${sortedByQcbs[0].combined.toFixed(2)} pts)`;
}

function renderOps() {
  const filter = document.getElementById("opsFilter").value;
  const filtered = filter === "ALL" ? booths : booths.filter((b) => b.stream === filter);
  const tbody = document.getElementById("opsBody");
  tbody.innerHTML = filtered.map((b) => `
    <tr>
      <td><strong>${escapeHtml(b.id)}</strong></td>
      <td>${escapeHtml(b.district)}</td>
      <td>${escapeHtml(b.kit)}</td>
      <td>${statusPill(b.stream)}</td>
      <td>${Number(b.uptime).toFixed(1)}%</td>
      <td>${escapeHtml(b.operator)}</td>
      <td><button class="btn btn-sm btn-outline" onclick="escalate('${escapeHtml(b.id)}','${escapeHtml(b.district)}')">Escalate</button></td>
    </tr>
  `).join("");

  const liveCount = booths.filter((b) => b.stream === "Live").length;
  const avgUptime = booths.length ? booths.reduce((s, b) => s + Number(b.uptime), 0) / booths.length : 0;

  document.getElementById("kpiTotalBooths").textContent = booths.length;
  document.getElementById("kpiLive").textContent = liveCount;
  document.getElementById("kpiUptime").textContent = avgUptime.toFixed(1) + "%";
  document.getElementById("kpiIncidents").textContent = incidents.length;

  document.getElementById("incidentLog").innerHTML = incidents.length
    ? incidents.map((msg) => `<li>${escapeHtml(msg)}</li>`).join("")
    : `<li>No open incidents.</li>`;
}

function escalate(id, district) {
  const ts = new Date().toLocaleTimeString();
  incidents.unshift(`${id} (${district}): Escalated to District Command Centre at ${ts}.`);
  save();
  renderOps();
}

function downloadCSV(filename, headers, rows) {
  const csv = [
    headers.join(","),
    ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

// Tab switching
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  });
});

// Forms & Controls
document.getElementById("bidForm").addEventListener("submit", (e) => {
  e.preventDefault();
  bids.unshift({
    id: Date.now(),
    title: document.getElementById("bidTitle").value.trim(),
    portal: document.getElementById("bidPortal").value,
    model: document.getElementById("bidModel").value,
    value: parseFloat(document.getElementById("bidValue").value),
    cost: parseFloat(document.getElementById("bidCost").value),
    status: document.getElementById("bidStatus").value,
    compliance: document.getElementById("bidCompliance").checked
  });
  e.target.reset();
  save();
  renderBids();
});

document.getElementById("boothForm").addEventListener("submit", (e) => {
  e.preventDefault();
  booths.unshift({
    id: document.getElementById("boothId").value.trim(),
    district: document.getElementById("boothDistrict").value.trim(),
    kit: document.getElementById("boothKit").value,
    stream: document.getElementById("boothStream").value,
    uptime: parseFloat(document.getElementById("boothUptime").value),
    operator: document.getElementById("boothOperator").value.trim()
  });
  e.target.reset();
  document.getElementById("boothUptime").value = "99.5";
  save();
  renderOps();
});

document.getElementById("bidSearch").addEventListener("input", renderBids);
document.getElementById("opsFilter").addEventListener("change", renderOps);
document.getElementById("calcQcbs").addEventListener("click", calculateQCBS);

document.getElementById("exportBids").addEventListener("click", () => {
  downloadCSV(
    "b2g_tender_pipeline.csv",
    ["Tender Name", "Portal", "Model", "Value (L)", "Cost (L)", "Margin (%)", "GFR/CVC Compliant", "Status"],
    bids.map((b) => [b.title, b.portal, b.model, b.value, b.cost, (((b.value - b.cost) / b.value) * 100).toFixed(1), b.compliance ? "Yes" : "Pending", b.status])
  );
});

document.getElementById("exportOps").addEventListener("click", () => {
  downloadCSV(
    "election_ops_status.csv",
    ["Booth ID", "District", "Kit Status", "Stream Status", "SLA Uptime (%)", "Operator"],
    booths.map((b) => [b.id, b.district, b.kit, b.stream, b.uptime, b.operator])
  );
});

document.getElementById("btnReset").addEventListener("click", () => {
  bids = [...DEFAULT_BIDS];
  booths = [...DEFAULT_BOOTHS];
  incidents = [...DEFAULT_INCIDENTS];
  save();
  renderBids();
  renderOps();
  calculateQCBS();
});

// Initial render
renderBids();
renderOps();
calculateQCBS();
