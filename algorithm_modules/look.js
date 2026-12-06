// LOOK disk scheduling
// Owner: Keyt Angela T. Amigleo

// sample data for the Sample Data button
import { LOOKSample } from "/algorithm_modules/sampleData.js";

// LOOK: the head moves in one direction and serves the requests on the way,
// then turns around at the last request and serves the other side.
// It does not go to the end of the disk.
function LOOK(arr, head, direction) {
  let left = [];
  let right = [];
  let seek_sequence = [];

  // split the requests: smaller than the head goes left, bigger goes right
  // if it is the same as the head, it is served first (distance is 0)
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < head) left.push(arr[i]);
    else if (arr[i] > head) right.push(arr[i]);
    else seek_sequence.push(arr[i]);
  }

  // sort both sides from smallest to biggest
  left.sort(function (a, b) {
    return a - b;
  });
  right.sort(function (a, b) {
    return a - b;
  });

  // the left side is flipped so the nearest request to the head comes first
  let leftNearestFirst = left.slice().reverse();

  // first = the side the head goes to first, second = the side after it turns around
  let first = direction == "right" ? right : leftNearestFirst;
  let second = direction == "right" ? leftNearestFirst : right;

  // this is the order the requests are served
  seek_sequence = seek_sequence.concat(first, second);

  // add the distance from one track to the next to get the total head movement
  let seek_count = 0;
  let position = head;
  for (let i = 0; i < seek_sequence.length; i++) {
    seek_count += Math.abs(seek_sequence[i] - position);
    position = seek_sequence[i];
  }

  return { seek_count: seek_count, seek_sequence: seek_sequence };
}

// shortcut for getting an element by its id
function lookEl(id) {
  return document.getElementById(id);
}

// shows the error message on the page
function lookShowError(text) {
  lookEl("message").textContent = text;
}

// only accepts whole numbers (no letters, no decimals)
function lookParseWhole(text) {
  text = String(text).trim();
  if (!/^-?\d+$/.test(text)) return NaN;
  return parseInt(text, 10);
}

// puts the results back to their starting values
function lookClearResults() {
  lookEl("outTotal").textContent = "0";
  lookEl("outAvg").textContent = "0";
  lookEl("outServed").textContent = "0";
  lookEl("outSeq").textContent = "-";
  lookEl("stepTable").innerHTML = "";
  lookEl("chart").innerHTML = "";
}

// makes the table that shows each step: from, to, and how far the head moved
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

// draws the path of the head from the starting head to each request
function lookDrawChart(head, sequence, diskSize) {
  let w = 900,
    padL = 30,
    padR = 30,
    rowH = 44,
    top = 30;
  let h = top + (sequence.length + 1) * rowH + 10;
  let pts = [head].concat(sequence);
  // the 1 is so it will not divide by zero when disk size is 1
  let span = Math.max(diskSize - 1, 1);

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

// runs when the Simulate button is clicked
function runLook() {
  lookShowError("");

  // get the values from the form
  let diskSize = lookParseWhole(lookEl("diskSize").value);
  let head = lookParseWhole(lookEl("head").value);
  let direction = lookEl("direction").value;
  let raw = lookEl("requests")
    .value.split(/[\s,]+/)
    .filter(function (t) {
      return t !== "";
    });

  // check the inputs, show a message and stop if something is wrong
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

  // run LOOK and show the results
  let out = LOOK(arr, head, direction);

  lookEl("outTotal").textContent = out.seek_count;
  lookEl("outAvg").textContent = (out.seek_count / arr.length).toFixed(2);
  lookEl("outServed").textContent = arr.length;
  lookEl("outSeq").textContent = head + " → " + out.seek_sequence.join(" → ");

  lookDrawSteps(head, out.seek_sequence);
  lookDrawChart(head, out.seek_sequence, diskSize);
}

// fills the form with the sample data
function sampleLook() {
  lookEl("diskSize").value = LOOKSample.DiskSize;
  lookEl("head").value = LOOKSample.InitialHead;
  lookEl("direction").value = LOOKSample.Direction;
  lookEl("requests").value = LOOKSample.Requests.join(", ");
  lookShowError("");
}

// clears the form and the results
function resetLook() {
  lookEl("diskSize").value = "";
  lookEl("head").value = "";
  lookEl("direction").value = "right";
  lookEl("requests").value = "";
  lookShowError("");
  lookClearResults();
}

// connect the buttons to their functions
lookEl("btnRun").onclick = runLook;
lookEl("btnSample").onclick = sampleLook;
lookEl("btnReset").onclick = resetLook;