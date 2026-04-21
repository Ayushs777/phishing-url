import { useMemo } from "react";
import "./cards.css";

const QUICK_TESTS = [
  { label: "Facebook Fake", url: "http://faceb00k-verify-secure.gq", tone: "malicious", icon: "fa-skull-crossbones" },
  { label: "PayPal Fake", url: "http://paypal-update-account-info.ml", tone: "malicious", icon: "fa-skull-crossbones" },
  { label: "Google", url: "https://www.google.com", tone: "safe", icon: "fa-circle-check" },
  { label: "z-lolz.net", url: "https://z-lolz.net", tone: "suspicious", icon: "fa-triangle-exclamation" },
  { label: "Banking Fake", url: "http://secure-banking-update.xyz", tone: "malicious", icon: "fa-skull-crossbones" },
  { label: "GitHub", url: "https://github.com", tone: "safe", icon: "fa-circle-check" },
];

export function ScannerCard({ url, onUrlChange, isScanning, onScan, onQuickScan, stats }) {
  const speedText = useMemo(() => `${(stats?.avgSpeedSeconds || 0).toFixed(1)}s`, [stats?.avgSpeedSeconds]);

  return (
    <section className="card scanCard">
      <div className="cardHead">
        <div>
          <div className="cardEyebrow">Scanner</div>
          <div className="cardTitle">Check a URL</div>
        </div>
        <span className={`pill status-pill ${isScanning ? "status-warning" : "status-active"}`}>
          <i className={`fa-solid ${isScanning ? "fa-spinner fa-spin" : "fa-signal"}`} />
          <span>{isScanning ? "SCANNING" : "ACTIVE"}</span>
        </span>
      </div>

      <div className="inputRow">
        <label className="input" htmlFor="urlInput">
          <span className="inputIcon" aria-hidden="true">
            <i className="fa-solid fa-link" />
          </span>
          <input
            id="urlInput"
            className="inputField"
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck="false"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => onUrlChange?.(e.target.value)}
            disabled={isScanning}
          />
        </label>

        <button className="btn btnPrimary" type="button" onClick={onScan} disabled={isScanning}>
          <i className="fa-solid fa-shield-halved" />
          <span>Scan</span>
        </button>
      </div>

      <div className="quick">
        <div className="quickTitle">
          <i className="fa-solid fa-flask" />
          Quick tests
        </div>
        <div className="chips">
          {QUICK_TESTS.map((t) => (
            <button
              key={t.url}
              type="button"
              className={`chip ${t.tone}`}
              onClick={() => onQuickScan?.(t.url)}
              disabled={isScanning}
              title={t.url}
            >
              <i className={`fa-solid ${t.icon}`} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="statLabel">Websites scanned</div>
          <div className="statValue">{Number(stats?.scanCount || 0).toLocaleString()}</div>
        </div>
        <div className="stat">
          <div className="statLabel">Threats flagged</div>
          <div className="statValue">{Number(stats?.threatCount || 0).toLocaleString()}</div>
        </div>
        <div className="stat">
          <div className="statLabel">Avg detection time</div>
          <div className="statValue">{speedText}</div>
        </div>
      </div>
    </section>
  );
}

