// Gets the inputs, runs LOOK and displays the results
// Owner: Keyt Angela T. Amigleo

import { LOOK } from "../algorithm_modules/look_algo.js";
import { LOOKSample } from "../algorithm_modules/sampleData.js";

const el = (id) => document.getElementById(id);

// shows an error message below the buttons
// an empty text clears the message
function showError(text) {
  const message = el("look-message");
  if (message) message.textContent = text;
}

// checks if the input is a whole number with no letters, decimals or negative signs
function parseWhole(text) {
  text = String(text).trim();
  if (!/^\d+$/.test(text)) return NaN;
  return parseInt(text, 10);
}

// runs each function when its corresponding button is clicked
document.addEventListener("DOMContentLoaded", () => {
  el("look-simulate-btn")?.addEventListener("click", simulate);
  el("look-reset-btn")?.addEventListener("click", resetFields);
  el("look-sample-btn")?.addEventListener("click", loadSample);
});

// runs the LOOK simulation using the values entered in the form
function simulate() {
  showError("");
  const inputs = validateFields();
  if (!inputs) return;

  // use the validated inputs to run the LOOK algorithm
  const results = LOOK(
    inputs.diskSize,
    inputs.initialHead,
    inputs.direction,
    inputs.requestQueue,
  );

  // get the total head movement and average seek distance
  const thm = results.seekCount;
  const avd = results.seekCount / inputs.requestQueue.length;

  renderResultsCard(
    inputs.diskSize,
    inputs.initialHead,
    thm,
    avd,
    results.seekSequence,
    results.headMovement,
    inputs.requestQueue.length,
  );
}

// displays the results returned by the LOOK algorithm
function renderResultsCard(ds, ih, thm, avd, seekseq, headMovement, requestsServed) {
  el("look-total-head-movement").textContent = thm;
  el("look-average-seek-distance").textContent = avd.toFixed(2);
  el("look-requests-served").textContent = requestsServed;
  // show the initial head position followed by the order of requests served
  el("look-seek-sequence").textContent = ih + " → " + seekseq.join(" → ");

  drawTable(headMovement);
  drawChart(ih, headMovement, ds);
}

// adds the head movement details to the Movement Breakdown table
// each row shows the step, starting position, next position, distance and type of movement
function drawTable(headMovement) {
  const tbody = el("look-movement-table");
  if (!tbody) return;

  tbody.replaceChildren();

  headMovement.forEach((movement, index) => {
    const row = document.createElement("tr");
    const values = [index + 1, movement.from, movement.to, movement.distance, movement.type];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });
}

// shows the path of the head in a chart
// the cylinders are shown at the top and each step goes down one row
function drawChart(head, headMovement, diskSize) {
  const w = 900, padL = 90, padR = 40, rowH = 52, top = 56;
  const h = top + headMovement.length * rowH + 40;
  const span = Math.max(diskSize - 1, 1); // prevents the value from being zero
  const x = (track) => padL + (track / span) * (w - padL - padR);
  const y = (i) => top + i * rowH;

  // get the starting head position and the positions it moves to
  const pts = [head].concat(headMovement.map((m) => m.to));

  let svg = '<svg viewBox="0 0 ' + w + " " + h + '" width="100%">';

  // show the cylinder numbers at the top of the chart
  // adjust the space between the numbers depending on the disk size
  const gap = span >= 100 ? 50 * Math.ceil(span / 200) : span >= 20 ? 10 : 1;
  const ticks = [];
  for (let t = 0; t <= span; t += gap) ticks.push(t);
  if (ticks[ticks.length - 1] !== span) ticks.push(span);
  ticks.forEach((t) => {
    svg += '<line class="grid-line" x1="' + x(t) + '" y1="28" x2="' + x(t) + '" y2="' + (h - 10) + '"/>';
    svg += '<text class="axis-label" x="' + x(t) + '" y="18">' + t + "</text>";
  });

  // show the starting position and the number for each step on the left side
  pts.forEach((p, i) => {
    svg += '<text class="step-label" x="14" y="' + (y(i) + 4) + '">' + (i === 0 ? "Start" : "Step " + i) + "</text>";
  });

  // connect the head positions using lines
  // use a different style to show when the head turns around
  headMovement.forEach((m, i) => {
    const turn = m.type === "Turn-around" ? " path-turn" : "";
    svg += '<line class="path-line' + turn + '" x1="' + x(pts[i]) + '" y1="' + y(i) + '" x2="' + x(pts[i + 1]) + '" y2="' + y(i + 1) + '"/>';
  });

  // add points to show each position of the head
  // the starting point and the turn-around point have different styles
  pts.forEach((p, i) => {
    let type = "point";
    if (i === 0) type += " point-start";
    else if (headMovement[i] && headMovement[i].type === "Turn-around") type += " point-turn";
    svg += '<circle class="' + type + '" cx="' + x(p) + '" cy="' + y(i) + '" r="6"/>';
    svg += '<text class="point-label" x="' + x(p) + '" y="' + (y(i) - 11) + '">' + p + "</text>";
  });

  const chartContainer = el("look-visualization-canvas");
  if (chartContainer) chartContainer.innerHTML = svg + "</svg>";
}

// fills in the form using the sample data
function loadSample() {
  el("look-diskSize").value = String(LOOKSample.DiskSize);
  el("look-initialHead").value = String(LOOKSample.InitialHead);
  el("look-initialDirection").value = LOOKSample.Direction;
  el("look-request-queue").value = LOOKSample.Requests.join(", ");
  showError("");
}

// clears the form and resets all the displayed results
function resetFields() {
  el("look-diskSize").value = "";
  el("look-initialHead").value = "";
  el("look-initialDirection").value = "right";
  el("look-request-queue").value = "";

  el("look-total-head-movement").textContent = "0";
  el("look-average-seek-distance").textContent = "0";
  el("look-requests-served").textContent = "0";
  el("look-seek-sequence").textContent = "-";
  el("look-visualization-canvas").innerHTML = "";
  el("look-movement-table").innerHTML = "";
  showError("");
}

// checks if the inputs are valid before running the LOOK algorithm
// returns the input values if everything is valid, otherwise shows an error message
function validateFields() {
  const diskSizeField = el("look-diskSize");
  const initialHeadField = el("look-initialHead");
  const directionField = el("look-initialDirection");
  const requestQueueField = el("look-request-queue");

  const diskSize = parseWhole(diskSizeField.value);
  const initialHead = parseWhole(initialHeadField.value);
  const direction = directionField.value.trim();

  // check if the disk size is a valid whole number
  if (isNaN(diskSize) || diskSize < 1) {
    showError("Disk size must be a whole number of at least 1.");
    diskSizeField.focus();
    return false;
  }

  // check if the initial head is within the disk size
  if (isNaN(initialHead) || initialHead < 0 || initialHead >= diskSize) {
    showError(`Initial head must be a whole number from 0 to ${diskSize - 1}.`);
    initialHeadField.focus();
    return false;
  }

  // check if the direction is either left or right
  if (direction !== "right" && direction !== "left") {
    showError("Please select a valid initial direction.");
    directionField.focus();
    return false;
  }

  // separate the requests using commas or spaces, then convert them into numbers
  const requestQueue = requestQueueField.value
    .trim()
    .split(/[\s,]+/)
    .filter((t) => t !== "")
    .map(parseWhole);

  // check if at least one request was entered
  if (requestQueue.length < 1) {
    showError("Enter at least 1 request.");
    requestQueueField.focus();
    return false;
  }

  // check if all requests are valid and within the disk size
  if (requestQueue.some((r) => isNaN(r) || r < 0 || r >= diskSize)) {
    showError(`Every request must be a whole number from 0 to ${diskSize - 1}.`);
    requestQueueField.focus();
    return false;
  }

  // return the inputs after all the checks are passed
  return { diskSize, initialHead, direction, requestQueue };
}