function validatePrioInput(processes) {
  if (!Array.isArray(processes) || processes.length === 0) return "Add at least one process.";
  const seen = new Set();
  for (const p of processes) {
    for (const key of ["pid", "arrival", "burst", "priority"]) {
      if (!Number.isInteger(p[key])) return `P${p.pid ?? "?"}: ${key} must be a whole number.`;
    }
    if (p.pid <= 0) return "PID must be 1 or higher.";
    if (seen.has(p.pid)) return `Duplicate PID: ${p.pid}.`;
    seen.add(p.pid);
    if (p.arrival < 0) return `P${p.pid}: arrival time cannot be negative.`;
    if (p.burst <= 0) return `P${p.pid}: burst time must be greater than 0.`;
    if (p.priority < 0) return `P${p.pid}: priority cannot be negative.`;
  }
  return null;
}


function byPriorityOrder(a, b) {
  return a.priority - b.priority || a.arrival - b.arrival || a.pid - b.pid;
}

function addGanttBlock(gantt, pid, start, end) {
  const last = gantt[gantt.length - 1];
  if (last && last.pid === pid) last.end = end;
  else gantt.push({ pid: pid, start: start, end: end });
}

function priorityPreemptive(input) {
  const procs = input.map(p => ({ ...p, remaining: p.burst, firstStart: -1 }));   // never modify caller's data
  const gantt = [];
  let time = 0, finished = 0, busy = 0;

  while (finished < procs.length) {
    const ready = procs.filter(p => p.remaining > 0 && p.arrival <= time).sort(byPriorityOrder);
    const waiting = procs.filter(p => p.remaining > 0 && p.arrival > time).map(p => p.arrival);
    const nextArrival = waiting.length ? Math.min(...waiting) : Infinity;

    if (ready.length === 0) {                       // nobody ready -> idle until next arrival
      addGanttBlock(gantt, null, time, nextArrival);
      time = nextArrival;
      continue;
    }

    const p = ready[0];
    if (p.firstStart < 0) p.firstStart = time;

    const end = Math.min(time + p.remaining, nextArrival);
    addGanttBlock(gantt, p.pid, time, end);
    p.remaining -= end - time;
    busy += end - time;
    time = end;
    if (p.remaining === 0) { p.completion = time; finished++; }
  }

  let sumW = 0, sumT = 0, sumR = 0;
  for (const p of procs) {
    p.turnaround = p.completion - p.arrival;
    p.waiting = p.turnaround - p.burst;
    p.response = p.firstStart - p.arrival;
    sumW += p.waiting; sumT += p.turnaround; sumR += p.response;
  }
  const n = procs.length;
  return {
    gantt,
    processes: procs,
    avgWaiting: sumW / n,
    avgTurnaround: sumT / n,
    avgResponse: sumR / n,
    cpuUtilization: (busy / time) * 100,
    throughput: n / time,
  };
}


const PRIO_MAX = 20;
const PRIO_SAMPLE = [
  { pid: 1, arrival: 0, burst: 8, priority: 3 },
  { pid: 2, arrival: 1, burst: 4, priority: 1 },
  { pid: 3, arrival: 2, burst: 2, priority: 4 },
  { pid: 4, arrival: 3, burst: 5, priority: 2 },
];

function prioEl(id) { return document.getElementById(id); }
function prioShowError(text) { prioEl("message").textContent = text; }

function prioAddRow(v) {
  v = v || {};
  const val = (x) => (x === undefined ? "" : x);
  const row = document.createElement("div");
  row.className = "prow";
  row.innerHTML =
    '<input type="number" min="1" placeholder="1" value="' + val(v.pid) + '">' +
    '<input type="number" min="0" placeholder="0" value="' + val(v.arrival) + '">' +
    '<input type="number" min="1" placeholder="5" value="' + val(v.burst) + '">' +
    '<input type="number" min="0" placeholder="1" value="' + val(v.priority) + '">' +
    '<button type="button" class="del" title="Remove"><i class="fa-solid fa-xmark"></i></button>';
  row.querySelector(".del").onclick = () => row.remove();
  prioEl("rows").appendChild(row);
}

function prioClearResults() {
  ["outWT", "outTAT", "outRT"].forEach((id) => (prioEl(id).textContent = "0"));
  ["outUtil", "outThru", "outSeq"].forEach((id) => (prioEl(id).textContent = "-"));
  prioEl("metricTable").innerHTML = "";
  prioEl("chart").innerHTML = "";
}


function prioReadRows() {
  const list = [];
  const rows = prioEl("rows").children;
  for (let i = 0; i < rows.length; i++) {
    const vals = Array.from(rows[i].querySelectorAll("input")).map((f) => f.value.trim());
    if (vals.every((x) => x === "")) continue;
    if (vals.some((x) => x === "")) return { error: "Row " + (i + 1) + ": fill in PID, arrival, burst, and priority." };
    list.push({ pid: Number(vals[0]), arrival: Number(vals[1]), burst: Number(vals[2]), priority: Number(vals[3]) });
  }
  return { list: list };
}

function prioDrawTable(result) {
  let html = '<table class="mtable"><thead><tr><th>PID</th><th>ARRIVAL</th><th>BURST</th><th>PRIORITY</th>' +
    "<th>COMPLETION</th><th>TURNAROUND</th><th>WAITING</th><th>RESPONSE</th></tr></thead><tbody>";
  result.processes.slice().sort((a, b) => a.pid - b.pid).forEach((p) => {
    html += "<tr><td>P" + p.pid + "</td><td>" + p.arrival + "</td><td>" + p.burst + "</td><td>" + p.priority +
      "</td><td>" + p.completion + "</td><td>" + p.turnaround + "</td><td>" + p.waiting + "</td><td>" + p.response + "</td></tr>";
  });
  prioEl("metricTable").innerHTML = html + "</tbody></table>";
}

function prioDrawGantt(gantt) {
  const total = gantt[gantt.length - 1].end;
  const unit = Math.max(24, Math.min(60, Math.floor(900 / total)));
  let svg = '<svg width="' + (total * unit + 40) + '" height="100" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
  gantt.forEach((g) => {
    const x = 20 + g.start * unit, bw = (g.end - g.start) * unit, idle = g.pid === null;
    svg += '<rect x="' + x + '" y="14" width="' + bw + '" height="46" rx="6" fill="' + (idle ? "#eef1f6" : "#ff7958") + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + (x + bw / 2) + '" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="' + (idle ? "#667085" : "#fff") + '">' +
      (idle ? "Idle" : "P" + g.pid) + "</text>" +
      '<text x="' + x + '" y="82" text-anchor="middle" font-size="11" font-weight="700" fill="#475467">' + g.start + "</text>";
  });
  svg += '<text x="' + (20 + total * unit) + '" y="82" text-anchor="middle" font-size="11" font-weight="700" fill="#475467">' + total + "</text></svg>";
  prioEl("chart").innerHTML = svg;
}

function runPrio() {
  const read = prioReadRows();
  if (read.error) { prioShowError(read.error); return; }
  const err = validatePrioInput(read.list);
  if (err) { prioShowError(err); return; }
  prioShowError("");

  const out = priorityPreemptive(read.list);
  prioEl("outWT").textContent = out.avgWaiting.toFixed(2);
  prioEl("outTAT").textContent = out.avgTurnaround.toFixed(2);
  prioEl("outRT").textContent = out.avgResponse.toFixed(2);
  prioEl("outUtil").textContent = out.cpuUtilization.toFixed(2) + "%";
  prioEl("outThru").textContent = out.throughput.toFixed(4);
  prioEl("outSeq").textContent = out.gantt.map((g) => (g.pid === null ? "Idle" : "P" + g.pid)).join(" \u2192 ");
  prioDrawTable(out);
  prioDrawGantt(out.gantt);
}

function resetPrio() {
  prioEl("rows").innerHTML = "";
  for (let i = 0; i < 3; i++) prioAddRow();
  prioShowError("");
  prioClearResults();
}

function samplePrio() {
  prioEl("rows").innerHTML = "";
  PRIO_SAMPLE.forEach(prioAddRow);
  prioShowError("");
  prioClearResults();
}

function addPrioRow() {
  if (prioEl("rows").children.length >= PRIO_MAX) { prioShowError("Maximum of " + PRIO_MAX + " processes."); return; }
  prioShowError("");
  prioAddRow();
}


function initPrio() {
  const needed = ["rows", "btnAdd", "btnRun", "btnReset", "btnSample", "message",
    "outWT", "outTAT", "outRT", "outUtil", "outThru", "outSeq", "metricTable", "chart"];
  const missing = needed.filter((id) => !document.getElementById(id));
  if (missing.length > 0) {
    console.error("prio.js: prio.html is missing these ids: " + missing.join(", "));
    return;
  }
  prioEl("btnAdd").onclick = addPrioRow;
  prioEl("btnRun").onclick = runPrio;
  prioEl("btnReset").onclick = resetPrio;
  prioEl("btnSample").onclick = samplePrio;
  for (let i = 0; i < 3; i++) prioAddRow();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPrio);
  else initPrio();
}

if (typeof module !== "undefined") module.exports = { priorityPreemptive, validatePrioInput };