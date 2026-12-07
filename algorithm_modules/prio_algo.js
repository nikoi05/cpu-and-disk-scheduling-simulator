
export const PRIO_MAX_PROCESSES = 30;
export const PRIO_MAX_VALUE = 250;

export function validatePrioInput(processes) {
  if (!Array.isArray(processes) || processes.length === 0) {
    return "Add at least one process.";
  }
  if (processes.length > PRIO_MAX_PROCESSES) {
    return `Maximum of ${PRIO_MAX_PROCESSES} processes allowed.`;
  }

  const seen = new Set();
  for (const p of processes) {
    for (const key of ["pid", "arrival", "burst", "priority"]) {
      if (!Number.isInteger(p[key])) {
        return `P${p.pid ?? "?"}: ${key} must be a whole number.`;
      }
      if (p[key] > PRIO_MAX_VALUE) {
        return `P${p.pid}: ${key} cannot exceed ${PRIO_MAX_VALUE}.`;
      }
    }
    if (p.pid <= 0) return "PID must be 1 or higher.";
    if (seen.has(p.pid)) return `Duplicate PID: ${p.pid}.`;
    seen.add(p.pid);

    if (p.arrival < 0) return `P${p.pid}: arrival time cannot be negative.`;
    if (p.burst <= 0) return `P${p.pid}: burst time must be greater than 0.`;
    if (p.priority < 0) return `P${p.pid}: priority cannot be negative.`;
  }
  return null;
}

function byPriorityOrder(a, b) {
  return a.priority - b.priority || a.arrival - b.arrival || a.pid - b.pid;
}

function addGanttBlock(gantt, pid, start, end) {
  const last = gantt[gantt.length - 1];
  if (last && last.pid === pid) {
    last.end = end;
  } else {
    gantt.push({ pid, start, end });
  }
}

export function priorityPreemptive(input) {
  const procs = input.map((p) => ({
    ...p,
    remaining: p.burst,
    firstStart: -1,
  }));
  const gantt = [];
  let time = 0;
  let finished = 0;
  let busy = 0;

  while (finished < procs.length) {
    const ready = procs
      .filter((p) => p.remaining > 0 && p.arrival <= time)
      .sort(byPriorityOrder);
    const waiting = procs
      .filter((p) => p.remaining > 0 && p.arrival > time)
      .map((p) => p.arrival);
    const nextArrival = waiting.length ? Math.min(...waiting) : Infinity;

    if (ready.length === 0) {
      addGanttBlock(gantt, null, time, nextArrival);
      time = nextArrival;
      continue;
    }

    const p = ready[0];
    if (p.firstStart < 0) p.firstStart = time;

    const end = Math.min(time + p.remaining, nextArrival);
    addGanttBlock(gantt, p.pid, time, end);
    p.remaining -= end - time;
    busy += end - time;
    time = end;

    if (p.remaining === 0) {
      p.completion = time;
      finished++;
    }
  }

  let sumW = 0;
  let sumT = 0;
  let sumR = 0;
  for (const p of procs) {
    p.turnaround = p.completion - p.arrival;
    p.waiting = p.turnaround - p.burst;
    p.response = p.firstStart - p.arrival;
    sumW += p.waiting;
    sumT += p.turnaround;
    sumR += p.response;
  }

  const n = procs.length;
  return {
    gantt,
    processes: procs,
    avgWaiting: sumW / n,
    avgTurnaround: sumT / n,
    avgResponse: sumR / n,
    cpuUtilization: (busy / time) * 100,
    throughput: n / time,
  };
}