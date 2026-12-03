function route(route){

    route = route

    switch(route){
        case '0':
            window.location.href ="../index.html";
            break;
        case '1':
            window.location.href ="../views/about.html";
            break;
        default:
            window.location.href ="../index.html";
            break;
    }
}
function schedulingRoute(route){
route = route
switch(route){
    case 'fcfs':
        window.location.href ="../views/fcfs.html";
        break;
    case 'prio':
        window.location.href ="../views/prio.html";
        break;
    case 'look':
        window.location.href ="../views/look.html";
        break;
    case 'c-scan':
        window.location.href ="../views/c-scan.html";
        break;
    default:
        window.location.href ="../index.html";
        break;
}
}