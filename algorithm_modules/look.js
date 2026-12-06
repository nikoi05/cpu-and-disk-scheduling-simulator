function LOOK(arr, head, direction) {
  let left = [];
  let right = [];
  let seek_sequence = [];

  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < head) left.push(arr[i]);
    else if (arr[i] > head) right.push(arr[i]);
    else seek_sequence.push(arr[i]);
  }

  left.sort(function (a, b) {
    return a - b;
  });
  right.sort(function (a, b) {
    return a - b;
  });

  let leftNearestFirst = left.slice().reverse();
  let rightNearestFirst = right;

  let first = direction == "right" ? rightNearestFirst : leftNearestFirst;
  let second = direction == "right" ? leftNearestFirst : rightNearestFirst;

  let reversal = null;
  if (first.length > 0 && second.length > 0) {
    reversal = first[first.length - 1];
  }

  seek_sequence = seek_sequence.concat(first, second);

  let seek_count = 0;
  let position = head;
  for (let i = 0; i < seek_sequence.length; i++) {
    seek_count += Math.abs(seek_sequence[i] - position);
    position = seek_sequence[i];
  }

  return {
    seek_count: seek_count,
    seek_sequence: seek_sequence,
    reversal: reversal,
  };
}

function lookEl(id) {
  return document.getElementById(id);
}

function lookShowError(text) {
  lookEl("message").textContent = text;
}

function lookParseWhole(text) {
  text = String(text).trim();
  if (!/^-?\d+$/.test(text)) return NaN;
  return parseInt(text, 10);
}

function lookClearResults() {
  lookEl("outTotal").textContent = "0";
  lookEl("outAvg").textContent = "0";
  lookEl("outServed").textContent = "0";
  lookEl("outTime").textContent = "-";
  lookEl("outSeq").textContent = "-";
  lookEl("outRev").textContent = "-";
  lookEl("stepTable").innerHTML = "";
  lookEl("chart").innerHTML = "";
}

function lookDrawSteps(head, sequence) {
  let html =
    '<table style="width:100%; border-collapse:collapse; font-size:14px;">';
  html +=
    '<tr style="text-align:left; color:#475467;">' +
    '<th style="padding:8px;">Step</th><th>From</th><th>To</th><th>Movement</th></tr>';

  let from = head;
  for (let i = 0; i < sequence.length; i++) {
    let move = Math.abs(sequence[i] - from);
    html +=
      '<tr style="border-top:1px solid #e5eaf1;">' +
      '<td style="padding:8px;">' +
      (i + 1) +
      "</td>" +
      "<td>" +
      from +
      "</td>" +
      "<td>" +
      sequence[i] +
      "</td>" +
      "<td>" +
      move +
      "</td></tr>";
    from = sequence[i];
  }
  html += "</table>";
  lookEl("stepTable").innerHTML = html;
}

function lookDrawChart(head, sequence, diskSize) {
  let w = 900,
    padL = 30,
    padR = 30,
    rowH = 44,
    top = 30;
  let h = top + (sequence.length + 1) * rowH + 10;
  let pts = [head].concat(sequence);
  let span = Math.max(diskSize - 1, 1); // avoids dividing by zero when diskSize = 1

  function x(track) {
    return padL + (track / span) * (w - padL - padR);
  }
  function y(i) {
    return top + i * rowH;
  }

  let svg =
    '<svg viewBox="0 0 ' +
    w +
    " " +
    h +
    '" width="100%" style="min-width:560px;">';
  svg +=
    '<line x1="' +
    padL +
    '" y1="14" x2="' +
    (w - padR) +
    '" y2="14" stroke="#e5eaf1"/>';
  svg +=
    '<text x="' +
    padL +
    '" y="10" font-size="11" fill="#667085" text-anchor="middle">0</text>';
  svg +=
    '<text x="' +
    (w - padR) +
    '" y="10" font-size="11" fill="#667085" text-anchor="middle">' +
    (diskSize - 1) +
    "</text>";

  let line = "";
  for (let i = 0; i < pts.length; i++) {
    line += x(pts[i]) + "," + y(i) + " ";
  }
  svg +=
    '<polyline points="' +
    line +
    '" fill="none" stroke="#ff7958" stroke-width="2.5"/>';

  for (let i = 0; i < pts.length; i++) {
    let color = i == 0 ? "#172033" : "#ff7958";
    svg +=
      '<circle cx="' +
      x(pts[i]) +
      '" cy="' +
      y(i) +
      '" r="6" fill="' +
      color +
      '"/>';
    svg +=
      '<text x="' +
      x(pts[i]) +
      '" y="' +
      (y(i) - 11) +
      '" font-size="12" font-weight="700" text-anchor="middle" fill="#111827">' +
      pts[i] +
      "</text>";
  }
  svg += "</svg>";
  lookEl("chart").innerHTML = svg;
}

function runLook() {
  lookShowError("");

  let diskSize = lookParseWhole(lookEl("diskSize").value);
  let head = lookParseWhole(lookEl("head").value);
  let seekText = lookEl("seekRate").value.trim();
  let seekRate = seekText === "" ? NaN : Number(seekText);
  let direction = lookEl("direction").value;
  let raw = lookEl("requests")
    .value.split(/[\s,]+/)
    .filter(function (t) {
      return t !== "";
    });

  if (isNaN(diskSize) || diskSize < 1) {
    lookShowError("Disk size must be a whole number of at least 1.");
    return;
  }
  if (isNaN(head) || head < 0 || head >= diskSize) {
    lookShowError(
      "Initial head must be a whole number from 0 to " + (diskSize - 1) + ".",
    );
    return;
  }
  if (seekText !== "" && (isNaN(seekRate) || seekRate < 0)) {
    lookShowError("Seek rate must be a number that is 0 or greater.");
    return;
  }
  if (raw.length < 1 || raw.length > 30) {
    lookShowError("Enter 1 to 30 requests.");
    return;
  }

  let arr = raw.map(lookParseWhole);
  for (let i = 0; i < arr.length; i++) {
    if (isNaN(arr[i]) || arr[i] < 0 || arr[i] >= diskSize) {
      lookShowError(
        "Every request must be a whole number from 0 to " +
          (diskSize - 1) +
          ".",
      );
      return;
    }
  }

  let out = LOOK(arr, head, direction);

  lookEl("outTotal").textContent = out.seek_count;
  lookEl("outAvg").textContent = (out.seek_count / arr.length).toFixed(2);
  lookEl("outServed").textContent = arr.length;
  lookEl("outRev").textContent = out.reversal === null ? "None" : out.reversal;
  lookEl("outTime").textContent = isNaN(seekRate)
    ? "-"
    : Math.round(out.seek_count * seekRate * 100) / 100;
  lookEl("outSeq").textContent = head + " → " + out.seek_sequence.join(" → ");

  lookDrawSteps(head, out.seek_sequence);
  lookDrawChart(head, out.seek_sequence, diskSize);
}

function sampleLook() {
  lookEl("diskSize").value = 200;
  lookEl("head").value = 53;
  lookEl("direction").value = "right";
  lookEl("seekRate").value = 4;
  lookEl("requests").value = "98, 183, 37, 122, 14, 124, 65, 67";
  lookShowError("");
}

function resetLook() {
  lookEl("diskSize").value = "";
  lookEl("head").value = "";
  lookEl("direction").value = "right";
  lookEl("seekRate").value = "";
  lookEl("requests").value = "";
  lookShowError("");
  lookClearResults();
}

function initLook() {
  let needed = [
    "diskSize",
    "head",
    "direction",
    "seekRate",
    "requests",
    "btnRun",
    "btnReset",
    "btnSample",
    "message",
    "outTotal",
    "outAvg",
    "outServed",
    "outTime",
    "outRev",
    "outSeq",
    "stepTable",
    "chart",
  ];
  let missing = [];
  for (let i = 0; i < needed.length; i++) {
    if (!document.getElementById(needed[i])) missing.push(needed[i]);
  }
  if (missing.length > 0) {
    console.error(
      "look.js: look.html is missing these ids: " + missing.join(", "),
    );
    return;
  }

  lookEl("btnRun").onclick = runLook;
  lookEl("btnSample").onclick = sampleLook;
  lookEl("btnReset").onclick = resetLook;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLook);
} else {
  initLook();
}
