import {
  priorityPreemptive,
  validatePrioInput,
  PRIO_MAX_PROCESSES,
  PRIO_MAX_VALUE,
} from "../algorithm_modules/prio_algo.js";
import { PRIOSample } from "../algorithm_modules/sampleData.js";

function prioEl(id) {
  return document.getElementById(id);
}

function prioShowError(text) {
  const message = prioEl("message");
  if (message) message.textContent = text;
}

function prioParseIntStrict(text) {
  text = String(text).trim();
  if (!/^-?\d+$/.test(text)) return NaN;
  return parseInt(text, 10);
}

function prioAddRow(v = {}) {
  const val = (x) => (x === undefined ? "" : x);
  const row = document.createElement("div");
  row.className = "prio-row";
  row.innerHTML =
    `<input type="number" min="1" max="${PRIO_MAX_VALUE}" placeholder="1" value="${val(v.pid)}">` +
    `<input type="number" min="0" max="${PRIO_MAX_VALUE}" placeholder="0" value="${val(v.arrival)}">` +
    `<input type="number" min="1" max="${PRIO_MAX_VALUE}" placeholder="5" value="${val(v.burst)}">` +
    `<input type="number" min="0" max="${PRIO_MAX_VALUE}" placeholder="1" value="${val(v.priority)}">` +
    `<button type="button" class="prio-del" title="Remove"><i class="fa-solid fa-xmark"></i></button>`;

  row.querySelector(".prio-del").addEventListener("click", () => row.remove());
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
    if (vals.some((x) => x === "")) {
      return { error: `Row ${i + 1}: fill in PID, arrival, burst, and priority.` };
    }

    const parsed = vals.map(prioParseIntStrict);
    if (parsed.some((n) => Number.isNaN(n))) {
      return { error: `Row ${i + 1}: PID, arrival, burst, and priority must be whole numbers.` };
    }

    list.push({
      pid: parsed[0],
      arrival: parsed[1],
      burst: parsed[2],
      priority: parsed[3],
    });
  }
  return { list };
}

function prioDrawTable(result) {
  let html =
    '<table class="prio-table"><thead><tr>' +
    "<th>PID</th><th>ARRIVAL</th><th>BURST</th><th>PRIORITY</th>" +
    "<th>COMPLETION</th><th>TURNAROUND</th><th>WAITING</th><th>RESPONSE</th>" +
    "</tr></thead><tbody>";

  result.processes
    .slice()
    .sort((a, b) => a.pid - b.pid)
    .forEach((p) => {
      html +=
        `<tr><td>P${p.pid}</td><td>${p.arrival}</td><td>${p.burst}</td><td>${p.priority}</td>` +
        `<td>${p.completion}</td><td>${p.turnaround}</td><td>${p.waiting}</td><td>${p.response}</td></tr>`;
    });

  prioEl("metricTable").innerHTML = html + "</tbody></table>";
}

function prioDrawGantt(gantt) {
  const total = gantt[gantt.length - 1].end;
  const unit = Math.max(28, Math.min(60, Math.floor(820 / total)));

  let html = '<div class="gantt">';
  gantt.forEach((g) => {
    const width = (g.end - g.start) * unit;
    const isIdle = g.pid === null;
    const label = isIdle ? "Idle" : `P${g.pid}`;
    html +=
      `<div class="gantt-block${isIdle ? " idle" : ""}" style="width: ${width}px;">` +
      `${label}<span class="gantt-time">${g.start}</span>` +
      `</div>`;
  });
  html += `<div class="gantt-end"><span class="gantt-time">${total}</span></div></div>`;

  prioEl("chart").innerHTML = html;
}

function runPrio() {
  const read = prioReadRows();
  if (read.error) {
    prioShowError(read.error);
    return;
  }

  const err = validatePrioInput(read.list);
  if (err) {
    prioShowError(err);
    return;
  }

  prioShowError("");
  const out = priorityPreemptive(read.list);

  prioEl("outWT").textContent = out.avgWaiting.toFixed(2);
  prioEl("outTAT").textContent = out.avgTurnaround.toFixed(2);
  prioEl("outRT").textContent = out.avgResponse.toFixed(2);
  prioEl("outUtil").textContent = `${out.cpuUtilization.toFixed(2)}%`;
  prioEl("outThru").textContent = out.throughput.toFixed(4);
  prioEl("outSeq").textContent = out.gantt
    .map((g) => (g.pid === null ? "Idle" : `P${g.pid}`))
    .join(" \u2192 ");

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
  PRIOSample.forEach((p) => prioAddRow(p));
  prioShowError("");
  prioClearResults();
}

function addPrioRow() {
  if (prioEl("rows").children.length >= PRIO_MAX_PROCESSES) {
    prioShowError(`Maximum of ${PRIO_MAX_PROCESSES} processes.`);
    return;
  }
  prioShowError("");
  prioAddRow();
}

function initPrio() {
  const needed = [
    "rows", "btnAdd", "btnRun", "btnReset", "btnSample", "message",
    "outWT", "outTAT", "outRT", "outUtil", "outThru", "outSeq",
    "metricTable", "chart",
  ];
  const missing = needed.filter((id) => !document.getElementById(id));
  if (missing.length > 0) {
    console.error("prio.js: prio.html is missing these ids: " + missing.join(", "));
    return;
  }

  prioEl("btnAdd").addEventListener("click", addPrioRow);
  prioEl("btnRun").addEventListener("click", runPrio);
  prioEl("btnReset").addEventListener("click", resetPrio);
  prioEl("btnSample").addEventListener("click", samplePrio);

  for (let i = 0; i < 3; i++) prioAddRow();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPrio);
} else {
  initPrio();
}