
const FCFS = {
    MAX_VALUE: 1000000,
    MAX_PROCESSES: 200,

    
    parseWhole: function (rawValue, label, minValue) {
        if (rawValue === null || rawValue === undefined) {
            return { ok: false, error: label + " must not be empty." };
        }

        const text = String(rawValue).trim();
        if (text === "") {
            return { ok: false, error: label + " must not be empty." };
        }

        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (ch < "0" || ch > "9") {
                return { ok: false, error: label + " must be a whole number (no letters, decimals, or negatives)." };
            }
        }

        const num = Number(text);
        if (num > this.MAX_VALUE) {
            return { ok: false, error: label + " is too large (max " + this.MAX_VALUE + ")." };
        }
        if (num < minValue) {
            return { ok: false, error: label + " must be at least " + minValue + "." };
        }

        return { ok: true, value: num };
    },

    validateProcess: function (rawProcess, existingPids) {
        const pidCheck = this.parseWhole(rawProcess.pid, "PID", 0);
        if (!pidCheck.ok) return pidCheck;

        const arrivalCheck = this.parseWhole(rawProcess.arrival, "Arrival Time", 0);
        if (!arrivalCheck.ok) return arrivalCheck;

        const burstCheck = this.parseWhole(rawProcess.burst, "Burst Time", 1);
        if (!burstCheck.ok) return burstCheck;

        if (existingPids.includes(pidCheck.value)) {
            return { ok: false, error: "PID " + pidCheck.value + " already exists." };
        }

        return {
            ok: true,
            value: {
                pid: pidCheck.value,
                arrival: arrivalCheck.value,
                burst: burstCheck.value
            }
        };
    },

    schedule: function (rawList) {
        if (!Array.isArray(rawList) || rawList.length === 0) {
            return { ok: false, errors: ["Add at least one process first."] };
        }
        if (rawList.length > this.MAX_PROCESSES) {
            return { ok: false, errors: ["Maximum of " + this.MAX_PROCESSES + " processes allowed."] };
        }

        const validProcesses = [];
        const usedPids = [];
        const errors = [];

        for (let i = 0; i < rawList.length; i++) {
            const check = this.validateProcess(rawList[i], usedPids);
            if (check.ok) {
                validProcesses.push(check.value);
                usedPids.push(check.value.pid);
            } else {
                errors.push("Row " + (i + 1) + ": " + check.error);
            }
        }

        if (errors.length > 0) {
            return { ok: false, errors: errors };
        }

        const queue = validProcesses.slice().sort(function (a, b) {
            if (a.arrival !== b.arrival) {
                return a.arrival - b.arrival;
            }
            return a.pid - b.pid;
        });

        const results = [];
        const gantt = [];
        let currentTime = 0;
        let busyTime = 0;

        let totalTurnaround = 0;
        let totalWaiting = 0;
        let totalResponse = 0;

        for (let i = 0; i < queue.length; i++) {
            const p = queue[i];

            if (currentTime < p.arrival) {
                gantt.push({
                    type: "idle",
                    pid: null,
                    start: currentTime,
                    end: p.arrival
                });
                currentTime = p.arrival;
            }

            const startTime = currentTime;
            const completionTime = startTime + p.burst;
            const turnaroundTime = completionTime - p.arrival;
            const waitingTime = turnaroundTime - p.burst;
            const responseTime = startTime - p.arrival;

            results.push({
                pid: p.pid,
                arrival: p.arrival,
                burst: p.burst,
                start: startTime,
                completion: completionTime,
                turnaround: turnaroundTime,
                waiting: waitingTime,
                response: responseTime
            });

            gantt.push({
                type: "process",
                pid: p.pid,
                start: startTime,
                end: completionTime
            });

            busyTime += p.burst;
            totalTurnaround += turnaroundTime;
            totalWaiting += waitingTime;
            totalResponse += responseTime;
            currentTime = completionTime;
        }

        const n = results.length;
        const totalTime = currentTime;

        return {
            ok: true,
            results: results,
            gantt: gantt,
            totalTime: totalTime,
            busyTime: busyTime,
            averages: {
                turnaround: totalTurnaround / n,
                waiting: totalWaiting / n,
                response: totalResponse / n
            },
            utilization: (busyTime / totalTime) * 100,
            throughput: n / totalTime
        };
    },

    sampleData: function () {
        return [
            { pid: 1, arrival: 17, burst: 15 },
            { pid: 2, arrival: 3, burst: 8 },
            { pid: 3, arrival: 1, burst: 23 },
            { pid: 4, arrival: 10, burst: 14 },
            { pid: 5, arrival: 11, burst: 20 },
            { pid: 6, arrival: 9, burst: 10 },
            { pid: 7, arrival: 18, burst: 11 },
            { pid: 8, arrival: 13, burst: 22 },
            { pid: 9, arrival: 15, burst: 11 },
            { pid: 10, arrival:18, burst: 12 }
        ];
    }
};