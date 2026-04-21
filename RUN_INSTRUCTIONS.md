## Web Application Vulnerability Scanner — Run Instructions (Windows)

### Quick start (recommended)

1) Install **Node.js (LTS)** from `https://nodejs.org`

2) Open the project folder:
- `web-vuln-scanner`

3) **Double-click**:
- `run.bat`

That’s it. It will:
- check Node/NPM
- install dependencies (first run only)
- start the app

### Production / offline-style run (recommended for demo)

If you want to run it like a deployed build (more stable than dev mode), **double-click**:

- `run_production.bat`

That will:
- install dependencies (if needed)
- build the app (`npm run build`)
- run the preview server (`npm run preview`)

### Manual start (if needed)

Open PowerShell/CMD in `web-vuln-scanner` and run:

```bash
npm install
npm run dev
```

Vite will print a URL like `http://127.0.0.1:5173` (or another port if busy).

### Notes / troubleshooting

- **First run is slower** because it installs dependencies.
- If you see a “port in use” message, just open the **URL Vite prints** (it will use the next port).
- If something breaks after copying to another PC, delete `node_modules` and run `run.bat` again.

