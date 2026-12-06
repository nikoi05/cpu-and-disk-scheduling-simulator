// this file contains the page's interaction, input validations, simulation, and other functions
import { CSCAN } from '../algorithm_modules/cscan_algo.js';

import { CSCANSample } from '../algorithm_modules/sampleData.js';

function cscanEl(id) {
    return document.getElementById(id);
}

function cscanShowError(text) {
    const message = cscanEl('message');
    if (message) message.textContent = text;
}

// Accept whole numbers only, matching the other scheduling pages.
function cscanParseWhole(text) {
    text = String(text).trim();
    if (!/^\d+$/.test(text)) return NaN;
    return parseInt(text, 10);
}

// STATES of the Result Contents
document.addEventListener('DOMContentLoaded', () => {
    const simulateButton = document.getElementById('cscan-simulate-btn');
    const resetButton = document.getElementById('cscan-reset-btn');
    const sampleButton = document.getElementById('cscan-sample-btn');

    simulateButton?.addEventListener('click', simulate);
    resetButton?.addEventListener('click', resetFields);
    sampleButton?.addEventListener('click', SampleData);
});
//main function to simulate the CSCAN disk scheduling algorithm
function simulate() {
    cscanShowError('');
    const inputs = validateFields();

    if (!inputs) return;

    //run the CSCAN algorithm with the validated inputs
    const results =CSCAN(inputs.diskSize, inputs.initialHead, inputs.direction, inputs.requestQueue);

    //get the values from the results
   const thm = results.seekCount;
   const avd = results.seekCount / inputs.requestQueue.length;
   const seekseq =results.seekSequence;
   const headMovement = results.headMovement;

    renderResultsCard( inputs.diskSize, inputs.initialHead,thm, avd, seekseq, headMovement, inputs.requestQueue.length);

}

//renders the results of the CSCAN algorithm to the page
function renderResultsCard(ds,ih,thm, avd, seekseq, headMovement, requestsServed) {

    document.getElementById('cscan-total-head-movement').textContent = thm;
    document.getElementById('cscan-average-seek-distance').textContent = avd.toFixed(2);
    document.getElementById('cscan-requests-served').textContent = requestsServed;
    document.getElementById('cscan-seek-sequence').textContent = seekseq.join('→');


    // populates the Table
    const tbody = document.querySelector('#cscan-result-table tbody');

    if (!tbody) return;

    tbody.replaceChildren();

    headMovement.forEach((movement, index) => {
        const row = document.createElement('tr');
        const values = [
            `Step ${index + 1}`,
            movement.from,
            movement.to,
            movement.distance,
            movement.type
        ];

        values.forEach((value) => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
    cscanDrawChart(ih, headMovement, ds)
}

function cscanDrawChart(head, movements, diskSize) {

    let w = 900;
    let padL = 60;
    let padR = 45;
    let rowH = 44;
    let top = 50;

    const pts = [head, ...movements.map(movement => movement.to)];

    let h = top + (pts.length * rowH) + 30;

    function x(track) {
        if (diskSize <= 1) return w / 2;

        return padL + (track / (diskSize - 1)) *
            (w - padL - padR);
    }

    function y(i) {
        return top + i * rowH;
    }

    let svg = `<svg viewBox="0 0 ${w} ${h}"
        width="100%" style="min-width:560px;">`;

    // Draw cylinder grid lines
    let labels = [0, 50, 100, 150, diskSize - 1];

    labels.forEach(track => {
        if (track < 0 || track >= diskSize) return;

        svg += `
            <line
                x1="${x(track)}"
                y1="30"
                x2="${x(track)}"
                y2="${h - 15}"
                stroke="#e5eaf1"
                stroke-dasharray="4,4"
            />

            <text
                x="${x(track)}"
                y="20"
                font-size="12"
                fill="#667085"
                text-anchor="middle"
            >${track}</text>
        `;
    });

    // Draw every movement, including boundary travel and circular jumps
    for (let i = 0; i < movements.length; i++) {
        const movementType = movements[i].type.trim();
        const isJump = movementType === "Circular Jump";
        const isBoundary = movementType === "Boundary";

        svg += `
            <line
                x1="${x(pts[i])}"
                y1="${y(i)}"
                x2="${x(pts[i + 1])}"
                y2="${y(i + 1)}"
                stroke="${isJump ? '#16a34a' : isBoundary ? '#FF0000' : '#ff7958'}"
                stroke-width="2.5"
                ${isJump ? 'stroke-dasharray="6,4"' : ''}
            />
        `;
    }

    // Draw points and labels
    for (let i = 0; i < pts.length; i++) {

        const movementType = i === 0 ? "Start" : movements[i - 1].type.trim();
        const color =
            i === 0 ? '#172033' :
            movementType === 'Circular Jump' ? '#16a34a' :
            movementType === 'Boundary' ? '#FF0000' :
            '#ff7958';

        svg += `
            <circle
                cx="${x(pts[i])}"
                cy="${y(i)}"
                r="6"
                fill="${color}"
            />

            <text
                x="${x(pts[i])}"
                y="${y(i) - 11}"
                font-size="12"
                font-weight="700"
                text-anchor="middle"
                fill="#111827"
            >${pts[i]}</text>

            <text
                x="10"
                y="${y(i) + 4}"
                font-size="11"
                fill="#667085"
            >${i === 0 ? 'Start' : 'Step ' + i}</text>
        `;
    }

    svg += '</svg>';

    const chartContainer = document.getElementById('cscan-visualization-canvas');

    if (chartContainer) {
        chartContainer.innerHTML = svg;
    }
}

// inserts the sample data
function SampleData() {
    const diskSizeField = document.getElementById('cscan-diskSize');
    const initialHeadField = document.getElementById('cscan-initialHead');
    const directionField = document.getElementById('cscan-initialDirection');
    const requestQueueField = document.getElementById('cscan-request-queue');

    if (!diskSizeField || !initialHeadField || !directionField || !requestQueueField) return;

    diskSizeField.value = String(CSCANSample.DiskSize);
    initialHeadField.value = String(CSCANSample.InitialHead);
    directionField.value = CSCANSample.Direction;
    requestQueueField.value = CSCANSample.Requests.join(', ');
    cscanShowError('');

}
//reset the input fields to default values
function resetFields() {
    document.getElementById('cscan-diskSize').value = '200';
    document.getElementById('cscan-initialHead').value = '67';
    document.getElementById('cscan-initialDirection').value = 'right';
    document.getElementById('cscan-request-queue').value = '98,183,37,122,14,124,65,67';

    //reset results
    document.getElementById('cscan-total-head-movement').textContent = "0";
    document.getElementById('cscan-average-seek-distance').textContent = "0";
    document.getElementById('cscan-requests-served').textContent = "0";
    document.getElementById('cscan-seek-sequence').textContent = "-";
    document.getElementById('cscan-visualization-canvas').innerHTML=" ";
    document.querySelector('#cscan-result-table tbody').innerHTML=" ";
    cscanShowError('');

}

//validates the input fields and returns the validated values or false with an inline error message
function validateFields() {
    //get the input fields
    const diskSizeField = document.getElementById('cscan-diskSize');
    const initialHeadField = document.getElementById('cscan-initialHead');
    const directionField = document.getElementById('cscan-initialDirection');
    const requestQueueField = document.getElementById('cscan-request-queue');

    //get the values from the input fields
    const diskSizeValue = diskSizeField.value.trim();
    const initialHeadValue = initialHeadField.value.trim();
    const direction = directionField.value.trim();
    const rawQueue = requestQueueField.value.trim();

    //checks if any of the required fields are empty
    if (!diskSizeValue || !initialHeadValue || !direction || !rawQueue) {
        cscanShowError('Please fill in all required fields.');
        return false;
    }

    const diskSize = cscanParseWhole(diskSizeValue);
    const initialHead = cscanParseWhole(initialHeadValue);
    //check if diskSize and initialHead are valid integers

    //Disk size
    if (isNaN(diskSize) || diskSize < 1) {
        cscanShowError('Disk size must be a whole number of at least 1.');
        diskSizeField.focus();
        return false;
    }
    // initial head
    if (isNaN(initialHead) || initialHead < 0 || initialHead >= diskSize) {
        cscanShowError(`Initial head must be a whole number from 0 to ${diskSize - 1}.`);
        initialHeadField.focus();
        return false;
    }
    //check if direction is valid
    if (direction !== 'right' && direction !== 'left') {
        cscanShowError('Please select a valid initial direction.');
        directionField.focus();
        return false;
    }
//check if request queue is valid, also formats it into an array
    const queueValues= rawQueue.trim().split(/[\s,]+/).map(cscanParseWhole);
    //check if valid integers and within disk size
    const isValidQueue = queueValues.length > 0 &&
        queueValues.every(num => !isNaN(num) && num >= 0 && num < diskSize);
    if (!isValidQueue) {
        cscanShowError(`Every request must be a whole number from 0 to ${diskSize - 1}.`);
        requestQueueField.focus();
        return false;
    }

    const requestQueue = queueValues;
    // returns the validated values
    return { diskSize, initialHead, direction, requestQueue };
}
