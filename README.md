# ICS26012 – Operating Systems: CPU & Disk Scheduling Simulator

A browser-based simulator for demonstrating CPU and disk-scheduling algorithms. The project is built with HTML5, CSS3, and vanilla JavaScript. It displays scheduling results, performance metrics, movement tables, Gantt charts, and disk-head visualizations.

Course: ICS26012 – Operating Systems  
Section: 3ITD  
Academic Year: 2026–2027

## Repository

<https://github.com/nikoi05/cpu-and-disk-scheduling-simulator>

## Live Deployment

- [Main menu](https://cpu-and-disk-scheduling-simulator.vercel.app/)

## Algorithms

### CPU Scheduling

- **First Come First Serve (FCFS)** — Executes processes in the order they arrive. It is simple and fair, but a long process at the front of the queue can make shorter processes wait.
- **Preemptive Priority (P-PRIO)** — Gives the CPU to the ready process with the highest priority. A newly arriving process can interrupt the current process when it has a higher priority.

### Disk Scheduling

- **LOOK** — Moves the disk head in one direction and services requests along the way. It changes direction at the last pending request instead of travelling to the physical end of the disk.
- **Circular SCAN (C-SCAN)** — Moves the disk head in one direction, travels to the physical boundary, jumps to the opposite boundary, and continues servicing requests in the same direction.

## How to Run the Simulator

The project does not require npm, a package installation, or a build step. The application starts from `index.html`. The recommended and supported way to run it is through the VS Code Live Server extension. Opening `index.html` directly with a double-click may block the CSS and JavaScript modules.

For the easiest option, open the live Vercel deployment from the link above. The local VS Code Live Server instructions are provided as an alternative.

### VS Code Live Server

VS Code Live Server provides the local web-server environment needed by the linked CSS files and JavaScript modules. It does not change the simulator or its algorithm logic.

1. Open the project folder in Visual Studio Code.
2. Install or enable the Live Server extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

## Using the Application

1. Open the main menu.
2. Select an algorithm.
3. Enter the required input values, or use the sample-data button when available.
4. Click **Simulate**.
5. Review the results, table, chart, or Gantt chart.
6. Use **Reset** to clear the current simulation.

## Project Structure

```text
index.html                    Main menu
views/                        Algorithm and About pages
algorithm_modules/            Scheduling algorithms and sample data
core/                         Page interaction, validation, and routing
assets/                       CSS files
```

## Technologies and External Resources

- HTML5, CSS3, and vanilla JavaScript
- Browser DOM APIs and inline SVG visualizations
- Font Awesome 6.5.2 for interface icons
- Google Fonts Manrope for typography

Font Awesome and Google Fonts are loaded from external CDNs, so an internet connection may be required for the icons and font to appear correctly. The scheduling logic itself does not use an external JavaScript algorithm library.

## Project Members

- Nicolas Martin Obra — Project Leader and C-SCAN
- Dean Angelo Lirio — FCFS and Documentation Lead
- Jon Benedict Quirino — Preemptive Priority and Video Lead
- Keyt Angela Amigleo — LOOK and Testing Lead
