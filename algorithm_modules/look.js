// ---------- ALGORITHM (from the original LOOK script) ----------
function LOOK(arr, head, direction)
{
    let seek_count = 0;
    let distance, cur_track;

    let left = [];
    let right = [];
    let seek_sequence = [];

    // Appending values which are
    // currently at left and right
    // direction from the head.
    for (let i = 0; i < arr.length; i++)   // was: i < size
    {
        if (arr[i] < head)
            left.push(arr[i]);
        if (arr[i] > head)
            right.push(arr[i]);
        if (arr[i] == head)                // request already under the head: distance 0
            seek_sequence.push(arr[i]);
    }

    // Sorting left and right vectors
    left.sort(function (a, b) { return a - b });
    right.sort(function (a, b) { return a - b });

    // Reversal point: where the head turns around.
    // Only exists if there are requests on BOTH sides of the head.
    let reversal = null;
    if (left.length > 0 && right.length > 0)
    {
        reversal = (direction == "right") ? right[right.length - 1] : left[0];
    }

    // Run the while loop two times:
    // scan one side, reverse, scan the other side
    let run = 2;
    while (run-- > 0)
    {
        if (direction == "left")
        {
            for (let i = left.length - 1; i >= 0; i--)
            {
                cur_track = left[i];
                seek_sequence.push(cur_track);
                distance = Math.abs(cur_track - head);
                seek_count += distance;
                head = cur_track;
            }
            direction = "right";
        }
        else if (direction == "right")
        {
            for (let i = 0; i < right.length; i++)
            {
                cur_track = right[i];
                seek_sequence.push(cur_track);
                distance = Math.abs(cur_track - head);
                seek_count += distance;
                head = cur_track;
            }
            direction = "left";
        }
    }

    // was: document.write(...). Now we return the answer.
    return { seek_count: seek_count, seek_sequence: seek_sequence, reversal: reversal };
}

// ---------- PAGE WIRING ----------
function lookEl(id) { return document.getElementById(id); }

function lookShowError(text) { lookEl("message").textContent = text; }

function lookClearResults() {
    lookEl("outTotal").textContent = "0";
    lookEl("outAvg").textContent = "0";
    lookEl("outServed").textContent = "0";
    lookEl("outTime").textContent = "-";
    lookEl("outSeq").textContent = "-";
    lookEl("chart").innerHTML = "";
    lookEl("outRev").textContent = "-";
}

function lookDrawChart(head, sequence, diskSize) {
    let w = 900, padL = 30, padR = 30, rowH = 44, top = 30;
    let h = top + (sequence.length + 1) * rowH + 10;
    let pts = [head].concat(sequence);

    function x(track) { return padL + (track / (diskSize - 1)) * (w - padL - padR); }
    function y(i) { return top + i * rowH; }

    let svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="min-width:560px;">';
    svg += '<line x1="' + padL + '" y1="14" x2="' + (w - padR) + '" y2="14" stroke="#e5eaf1"/>';
    svg += '<text x="' + padL + '" y="10" font-size="11" fill="#667085" text-anchor="middle">0</text>';
    svg += '<text x="' + (w - padR) + '" y="10" font-size="11" fill="#667085" text-anchor="middle">' + (diskSize - 1) + '</text>';

    let line = "";
    for (let i = 0; i < pts.length; i++) {
        line += x(pts[i]) + "," + y(i) + " ";
    }
    svg += '<polyline points="' + line + '" fill="none" stroke="#ff7958" stroke-width="2.5"/>';

    for (let i = 0; i < pts.length; i++) {
        let color = (i == 0) ? "#172033" : "#ff7958";
        svg += '<circle cx="' + x(pts[i]) + '" cy="' + y(i) + '" r="6" fill="' + color + '"/>';
        svg += '<text x="' + x(pts[i]) + '" y="' + (y(i) - 11) + '" font-size="12" font-weight="700" text-anchor="middle" fill="#111827">' + pts[i] + '</text>';
    }
    svg += '</svg>';
    lookEl("chart").innerHTML = svg;
}

function runLook() {
    lookShowError("");

    let diskSize = parseInt(lookEl("diskSize").value);
    let head = parseInt(lookEl("head").value);
    let seekRate = parseFloat(lookEl("seekRate").value);
    let direction = lookEl("direction").value;
    let raw = lookEl("requests").value.split(/[\s,]+/);

    if (isNaN(diskSize) || isNaN(head)) {
        lookShowError("Please fill in disk size and initial head.");
        return;
    }

    let arr = [];
    for (let i = 0; i < raw.length; i++) {
        if (raw[i] === "") continue;
        arr.push(parseInt(raw[i]));
    }

    if (arr.length < 1 || arr.length > 10) {
        lookShowError("Enter 1 to 10 requests.");
        return;
    }
    if (head < 0 || head >= diskSize) {
        lookShowError("Initial head must be between 0 and " + (diskSize - 1) + ".");
        return;
    }
    for (let i = 0; i < arr.length; i++) {
        if (isNaN(arr[i]) || arr[i] < 0 || arr[i] >= diskSize) {
            lookShowError("Every request must be a whole number from 0 to " + (diskSize - 1) + ".");
            return;
        }
    }

    let out = LOOK(arr, head, direction);

    lookEl("outTotal").textContent = out.seek_count;
    lookEl("outAvg").textContent = (out.seek_count / arr.length).toFixed(2);
    lookEl("outServed").textContent = arr.length;
    lookEl("outRev").textContent = (out.reversal === null) ? "None" : out.reversal;
    lookEl("outTime").textContent = isNaN(seekRate) ? "-" : (out.seek_count * seekRate);
    lookEl("outSeq").textContent = head + " → " + out.seek_sequence.join(" → ");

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

// Attach the buttons (works whether the page is still loading or already loaded)
function initLook() {
    let needed = ["diskSize", "head", "direction", "seekRate", "requests",
                  "btnRun", "btnReset", "btnSample", "message",
                  "outTotal", "outAvg", "outServed", "outTime", "outRev", "outSeq", "chart"];
    let missing = [];
    for (let i = 0; i < needed.length; i++) {
        if (!document.getElementById(needed[i])) missing.push(needed[i]);
    }
    if (missing.length > 0) {
        console.error("look.js: look.html is missing these ids: " + missing.join(", "));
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