import { useEffect, useMemo, useState } from "react";
import { ScannerCard } from "./components/ScannerCard.jsx";
import { ThreeHero } from "./components/ThreeHero.jsx";
import { ReportCard } from "./components/ReportCard.jsx";
import { ToastViewport, useToasts } from "./components/Toasts.jsx";
import { analyzeUrlHeuristics } from "./lib/analyzeUrlHeuristics.js";
import { formatReport } from "./lib/formatReport.js";
import "./App.css";

export default function App() {
  const [url, setUrl] = useState("https://z-lolz.net");
  const [isScanning, setIsScanning] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const [threatCount, setThreatCount] = useState(0);
  const [detectionTimes, setDetectionTimes] = useState([]);
  const [report, setReport] = useState(null);

  const { toasts, pushToast, removeToast } = useToasts();

  const avgSpeed = useMemo(() => {
    if (!detectionTimes.length) return 0;
    const total = detectionTimes.reduce((a, b) => a + b, 0);
    return total / detectionTimes.length;
  }, [detectionTimes]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("wav_scanner_theme");
    const preferLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
    document.documentElement.dataset.theme = savedTheme || (preferLight ? "light" : "dark");
  }, []);

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("wav_scanner_theme", next);
  }

  async function runScan(nextUrl) {
    const input = String(nextUrl ?? url).trim();
    if (!input || input === "https://" || input === "http://") {
      pushToast({ title: "Invalid URL", message: "Please enter a valid URL to scan.", type: "error" });
      return;
    }

    let parsed;
    try {
      parsed = new URL(input);
    } catch {
      pushToast({
        title: "Invalid format",
        message: "Use a full URL like https://example.com",
        type: "error",
      });
      return;
    }

    setIsScanning(true);
    setReport(null);
    setScanCount((c) => c + 1);

    const start = performance.now();
    await new Promise((r) => setTimeout(r, 1150));
    const detectionTime = (performance.now() - start) / 1000;

    setDetectionTimes((t) => [...t, detectionTime]);

    const analysis = analyzeUrlHeuristics(parsed.href);
    if (analysis.score < 70) setThreatCount((t) => t + 1);

    setReport(formatReport({ url: parsed.href, analysis, detectionTimeSeconds: detectionTime }));
    setIsScanning(false);
  }

  return (
    <div className="app">
      <div className="bg" />

      <header className="topbar">
        <div className="shell topbar__inner">
          <div className="brand">
            <div className="brand__icon" aria-hidden="true">
              <i className="fa-solid fa-shield-halved" />
            </div>
            <div className="brand__text">
              <div className="brand__name">Web Application Vulnerability Scanner</div>
              <div className="brand__tag">URL risk scoring · heuristic detection · downloadable report</div>
            </div>
          </div>

          <div className="topbar__actions">
            <span className="pill status-pill status-active">
              <i className="fa-solid fa-wand-magic-sparkles" />
              <span>DETECTION ON</span>
            </span>

            <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Toggle theme">
              <i className={document.documentElement.dataset.theme === "light" ? "fa-solid fa-moon" : "fa-solid fa-sun"} />
            </button>
          </div>
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <div className="hero__left">
            <div className="hero__kicker">
              <span className="dot" />
              Live scan ready
            </div>
            <h1 className="hero__title">
              Find phishing-style patterns <span className="hero__titleAccent">before you click</span>
            </h1>
            <p className="hero__subtitle">
              Paste any URL to generate a risk score, red flags, and next-step recommendations. Export the report for
              documentation.
            </p>

            <div className="hero__highlights">
              <div className="mini">
                <div className="mini__icon">
                  <i className="fa-solid fa-bolt" />
                </div>
                <div className="mini__text">
                  <div className="mini__title">Fast</div>
                  <div className="mini__desc">Heuristic analysis in ~1s</div>
                </div>
              </div>
              <div className="mini">
                <div className="mini__icon">
                  <i className="fa-solid fa-shield" />
                </div>
                <div className="mini__text">
                  <div className="mini__title">Actionable</div>
                  <div className="mini__desc">Risk level + clear recommendations</div>
                </div>
              </div>
              <div className="mini">
                <div className="mini__icon">
                  <i className="fa-solid fa-download" />
                </div>
                <div className="mini__text">
                  <div className="mini__title">Exportable</div>
                  <div className="mini__desc">Download report as JSON or PDF</div>
                </div>
              </div>
            </div>
          </div>

          <div className="hero__right">
            <ThreeHero />

            <ScannerCard
              url={url}
              onUrlChange={setUrl}
              isScanning={isScanning}
              onScan={() => runScan(url)}
              onQuickScan={(u) => {
                setUrl(u);
                runScan(u);
              }}
              stats={{ scanCount, threatCount, avgSpeedSeconds: avgSpeed }}
            />

            {report ? <ReportCard report={report} /> : null}
          </div>
        </section>

        <footer className="footer">
          <div className="footer__left">
            <div className="footer__brand">
              <i className="fa-solid fa-shield-halved" /> <span>Web Application Vulnerability Scanner</span>
            </div>
            <div className="footer__muted">React · Vite · Three.js · Local heuristic scan</div>
          </div>
          <div className="footer__right">
            <span className="pill subtle">
              <i className="fa-solid fa-code" />
              Client-only
            </span>
          </div>
        </footer>
      </main>

      <ToastViewport toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
