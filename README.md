# Scratch Off Map

Click countries on an interactive world map to mark them as visited, then export your personal travel map as a PDF.

**Live site:** https://mahalaabiyad.github.io/scratch-off-map/

## Features

- Interactive world map (click to toggle visited / not-visited)
- Visited countries persist in your browser (`localStorage`) — no account, no server
- Sidebar with sortable list of visited countries
- One-click PDF export of your personalized map
- Fully static — runs on GitHub Pages, free forever

## Tech

Pure HTML, CSS and vanilla JavaScript. No build step. Libraries loaded from CDN:

- [`jsvectormap`](https://github.com/themustafaomar/jsvectormap) — the world SVG map
- [`html2canvas`](https://html2canvas.hertzen.com/) — DOM-to-canvas capture
- [`jsPDF`](https://github.com/parallax/jsPDF) — PDF generation

## Run locally

Just open `index.html` in a browser. That's it.

## License

MIT
