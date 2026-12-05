// this file contains the page's interaction, input validations, simulation, and other functions




// STATES of the Result Contents
document.addEventListener('DOMContentLoaded', () => {
    const activeState = document.getElementById('cscan-active-state');
    const emptyState = document.getElementById('cscan-empty-state');
    const simulateButton = document.getElementById('cscan-simulate-btn');
    const resetButton = document.getElementById('cscan-reset-btn');

    if (!activeState || !emptyState) return;

    const showState = (stateToShow) => {
        activeState.classList.toggle('active', stateToShow === activeState);
        emptyState.classList.toggle('active', stateToShow === emptyState);
    };

    simulateButton?.addEventListener('click', simulate);
    resetButton?.addEventListener('click', resetFields);

    window.showCscanState = showState;
});
//main function to simulate the CSCAN disk scheduling algorithm
function simulate() {
    const inputs = validateFields();

    if (!inputs) return;

    console.log(inputs);
    window.showCscanState?.(document.getElementById('cscan-active-state'));

}
//reset the input fields to default values
function resetFields() {
    document.getElementById('cscan-diskSize').value = '200';
    document.getElementById('cscan-initialHead').value = '67';
    document.getElementById('cscan-initialDirection').value = '';
    document.getElementById('cscan-request-queue').value = '98,183,37,122,14,124,65,67';
    window.showCscanState?.(document.getElementById('cscan-empty-state'));
}

//validates the input fields and returns the validated values or if invalid, it returns false and shows an alert message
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
        alert('Please fill in all required fields.');
        return false;
    }

    const diskSize = Number(diskSizeValue);
    const initialHead = Number(initialHeadValue);
    //check if diskSize and initialHead are valid integers

    //Disk size
    if (!Number.isInteger(diskSize) || diskSize < 1) {
        alert('Disk size must be a whole number greater than 0.');
        diskSizeField.focus();
        return false;
    }
    // initial head
    if (!Number.isInteger(initialHead) || initialHead < 0 || initialHead >= diskSize) {
        alert(`Initial head must be a whole number from 0 to ${diskSize - 1}.`);
        initialHeadField.focus();
        return false;
    }
    //check if direction is valid
    if (direction !== 'right' && direction !== 'left') {
        alert('Please select a valid initial direction.');
        directionField.focus();
        return false;
    }
//check if request queue is valid, also formats it into an array
    const queueValues= rawQueue.trim().split(/[\s,]+/).map(Number);
    //check if valid integers and within disk size
    const isValidQueue = queueValues.every(num => Number.isInteger(num) && num >= 0 && num < diskSize);
    if (!isValidQueue) {
        alert(`Request queue must contain whole numbers from 0 to ${diskSize - 1}, separated by commas or spaces.`);
        requestQueueField.focus();
        return false;
    }

    requestQueue=queueValues;
    // returns the validated values
    return { diskSize, initialHead, direction, requestQueue };
}
