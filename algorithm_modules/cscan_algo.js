// this is the main algorithm function for the CSCAN disk scheduling algorithm



export function CSCAN(diskSize, initialHead, direction, requestQueue){

//counter for the total number of seek operations
let seekCount = 0;
let distance, currentTrack;
//arrays to store the order of requests
let left = [];
let right = [];
let atHead = [];
//final order of tracks
let seekSequence = [];
//tracks the each head movement
let headMovement = [];

//divide the requests into left and right arrays based on the initial head position
for (let i = 0; i < requestQueue.length; i++) {
    //requests at the current head are serviced immediately with zero movement
    if(requestQueue[i]< initialHead){
        left.push(requestQueue[i]);
    }
    else if(requestQueue[i]> initialHead){
        right.push(requestQueue[i]);
    }
    else {
        atHead.push(requestQueue[i]);
    }
}

//sor the left and right arrays
left.sort((a, b) => a - b);
right.sort((a, b) => a - b);

//include the starting head position when it is not also a request
if (atHead.length === 0) {
    seekSequence.push(initialHead);
}

//service requests already under the head before moving in either direction
for(let i = 0; i < atHead.length; i++){
    seekSequence.push(atHead[i]);
    headMovement.push({
        from: initialHead,
        to: atHead[i],
        distance: 0,
        type: "Service"
    });
}

//run the CSCAN algorithm based on the initial direction
if (direction === 'right'){
    for(let i=0; i <right.length; i++){
        currentTrack = right[i];
        //pushes the current track to the seek sequence
        seekSequence.push(currentTrack);

        //calculates the distance from the initial head to the current track
        distance = Math.abs(currentTrack-initialHead);

        headMovement.push({
                from: initialHead,
                to: currentTrack,
                distance: distance,
                type: "Service"
            });
        //adds the distancce to the total seek count
        seekCount += distance;
        //sets the next initial head to the current track
        initialHead= currentTrack;

    }
    //travel to the physical end of the disk before the circular jump
    distance = Math.abs((diskSize - 1) - initialHead);
    headMovement.push({
        from: initialHead,
        to: diskSize - 1,
        distance: distance,
        type: "Boundary"
    });
    seekCount += distance;
    seekSequence.push(diskSize - 1);
    initialHead = diskSize - 1;

    //circular Jump to the beginning of the disk
    distance = diskSize - 1;

    headMovement.push({
        from: initialHead,
        to: 0,
        distance: distance,
        type: " Circular Jump"
    });
    seekSequence.push(0);
    // jump to the beginning of the disk
    initialHead = 0;
    //adds the distance from the last track to the beginning of the disk to the total seek count
    seekCount += distance;

    //services the remaining request

    for(let i=0; i <left.length; i++){
        currentTrack = left[i];
        distance = Math.abs(currentTrack-initialHead);


        //records the head movement from the initial head to the current track
        headMovement.push({
            from: initialHead,
            to: currentTrack,
            distance: distance,
            type: "Service"
        });

        seekSequence.push(currentTrack);
        seekCount += distance;
        initialHead= currentTrack;
    }
}else{
    //first service the left side of the disk
    for(let i=left.length-1; i >=0; i--){
        currentTrack = left[i];
       
        distance = Math.abs(currentTrack-initialHead);

        headMovement.push({
                from: initialHead,
                to: currentTrack,
                distance: distance,
                type: "Service"
            });
        seekSequence.push(currentTrack);
        seekCount += distance;
        initialHead= currentTrack;
    }
    //travel to the physical beginning of the disk before the circular jump
    distance = Math.abs(initialHead);
    headMovement.push({
        from: initialHead,
        to: 0,
        distance: distance,
        type: "Boundary"
    });
    seekCount += distance;
    seekSequence.push(0);
    initialHead = 0;

    //circular jump to the end of the disk
    distance = diskSize - 1;
      headMovement.push({
            from: initialHead,
            to: diskSize - 1,
            distance: distance,
            type: "Circular Jump"
        });
    seekSequence.push(diskSize - 1);
  
    initialHead = diskSize - 1;
    seekCount += distance;

    //services the right side of the disk
    for(let i=right.length-1; i >=0; i--){
        currentTrack = right[i];
       
        distance = Math.abs(currentTrack-initialHead);
          headMovement.push({
                from: initialHead,
                to: currentTrack,
                distance: distance,
                type: "Service"
            });
        seekSequence.push(currentTrack)
        seekCount += distance;
        initialHead= currentTrack;
    } 
   
}

return { seekCount, seekSequence, headMovement};
}
