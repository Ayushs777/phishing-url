# Web Application Vulnerability Scanner

React-based UI with a **3D cyber design** and a **Download Report** section (JSON + PDF).

## Features

- **URL scanning** with heuristic detection (no API key required)
- **Risk score** + warnings/positives + recommendations
- **3D design** using Three.js via React Three Fiber/Drei
- **Download report** as:
  - JSON (for integrations / storage)
  - PDF (for audit tickets / sharing)

## Run locally

From this folder (`web-vuln-scanner`):

```bash
npm install
npm run dev
```

Vite will print the local URL (usually `http://127.0.0.1:5173`, or it may pick the next port if it’s already in use).

## Build

```bash
npm run build
npm run preview
```

## Tech

- React + Vite
- Three.js (`three`, `@react-three/fiber`, `@react-three/drei`)
- PDF export: `jspdf`
