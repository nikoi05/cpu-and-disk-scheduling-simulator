// LOOK disk scheduling algorithm
// Owner: Keyt Angela T. Amigleo

// LOOK: the head moves in one direction and serves the requests along the way.
// When it reaches the last request in that direction, it turns around and serves the requests on the other side.
// It does not go all the way to the end of the disk.
// It uses the same inputs and outputs as CSCAN so both modules work the same way.
export function LOOK(diskSize, initialHead, direction, requestQueue) {
  let seekCount = 0;
  let left = [];
  let right = [];
  let atHead = [];
  let seekSequence = [];
  let headMovement = [];

  // separate the requests based on whether they are to the left or right of the head
  // requests at the current head position are served first since there is no movement needed
  for (let i = 0; i < requestQueue.length; i++) {
    if (requestQueue[i] < initialHead) left.push(requestQueue[i]);
    else if (requestQueue[i] > initialHead) right.push(requestQueue[i]);
    else atHead.push(requestQueue[i]);
  }

  // arrange the requests on both sides from smallest to biggest
  left.sort((a, b) => a - b);
  right.sort((a, b) => a - b);

  // reverse the left side so the nearest request to the head comes first
  let leftNearestFirst = left.slice().reverse();

  // choose which side the head will serve first based on its direction
  // the other side will be served after the head turns around
  let first = direction === "right" ? right : leftNearestFirst;
  let second = direction === "right" ? leftNearestFirst : right;

  // combine the requests based on the order they will be served
  seekSequence = atHead.concat(first, second);

  // find where the head turns around when there are requests on both sides
  // if there are no requests on the other side, there is no turn-around
  let turnStep = -1;
  if (first.length > 0 && second.length > 0) {
    turnStep = atHead.length + first.length;
  }

  // calculate how far the head moves from one request to the next
  // add all the movements to get the total seek count
  let position = initialHead;
  for (let i = 0; i < seekSequence.length; i++) {
    let distance = Math.abs(seekSequence[i] - position);
    headMovement.push({
      from: position,
      to: seekSequence[i],
      distance: distance,
      type: i === turnStep ? "Turn-around" : "Service",
    });
    seekCount += distance;
    position = seekSequence[i];
  }

  return { seekCount, seekSequence, headMovement };
}