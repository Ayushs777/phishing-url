import { useMemo } from "react";
import { jsPDF } from "jspdf";
import "./cards.css";

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadPdf(filename, report) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentW = pageW - margin * 2;

  const colors = {
    ink: [15, 23, 42],
    muted: [71, 85, 105],
    bg: [248, 250, 252],
    card: [255, 255, 255],
    stroke: [226, 232, 240],
    safe: [16, 185, 129],
    warn: [245, 158, 11],
    danger: [239, 68, 68],
    brandA: [37, 99, 235],
    brandB: [124, 58, 237],
  };

  const riskColor =
    report.riskLevel === "safe" ? colors.safe : report.riskLevel === "warning" ? colors.warn : colors.danger;

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function setFill(rgb) {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  }

  function setDraw(rgb) {
    doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  }

  function setText(rgb) {
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }

  function roundRect(x, y, w, h, r, style = "S") {
    doc.roundedRect(x, y, w, h, r, r, style);
  }

  function hr(y) {
    setDraw(colors.stroke);
    doc.setLineWidth(1);
    doc.line(margin, y, margin + contentW, y);
  }

  function writeKeyValue(x, y, k, v, maxW) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    setText(colors.muted);
    doc.text(k.toUpperCase(), x, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    setText(colors.ink);
    const wrapped = doc.splitTextToSize(String(v ?? ""), maxW);
    doc.text(wrapped, x, y + 14);
    return y + 14 + wrapped.length * 13;
  }

  // Page background
  setFill(colors.bg);
  doc.rect(0, 0, pageW, pageH, "F");

  // Header band
  const headerH = 92;
  setFill([255, 255, 255]);
  doc.rect(0, 0, pageW, headerH, "F");
  setDraw(colors.stroke);
  doc.setLineWidth(1);
  doc.line(0, headerH, pageW, headerH);

  // "Logo" (vector) - shield + gradient-ish bars
  const logoX = margin;
  const logoY = 26;
  const logoS = 40;

  // base badge
  setFill([241, 245, 249]);
  setDraw(colors.stroke);
  roundRect(logoX, logoY, logoS, logoS, 10, "FD");

  // shield mark
  const cx = logoX + logoS / 2;
  const cy = logoY + logoS / 2 + 2;
  setFill(colors.brandA);
  setDraw(colors.brandA);
  doc.triangle(cx - 9, cy - 10, cx + 9, cy - 10, cx, cy + 12, "F");
  setFill(colors.brandB);
  doc.triangle(cx - 7, cy - 8, cx + 7, cy - 8, cx, cy + 9, "F");
  setFill([255, 255, 255]);
  doc.circle(cx, cy - 3, 2.2, "F");

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  setText(colors.ink);
  doc.text("Web Application Vulnerability Scanner", logoX + logoS + 12, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  setText(colors.muted);
  doc.text("Security scan report (client-side heuristic)", logoX + logoS + 12, 64);

  // Risk badge
  const badgeText = `${report.riskLevel.toUpperCase()}  ·  ${report.score}/100`;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  const badgeW = clamp(doc.getTextWidth(badgeText) + 22, 120, 220);
  const badgeH = 26;
  const badgeX = pageW - margin - badgeW;
  const badgeY = 36;
  setFill([riskColor[0], riskColor[1], riskColor[2]]);
  setDraw([riskColor[0], riskColor[1], riskColor[2]]);
  roundRect(badgeX, badgeY, badgeW, badgeH, 13, "FD");
  setText([255, 255, 255]);
  doc.text(badgeText, badgeX + 11, badgeY + 17);

  // Content cards
  let y = headerH + 18;

  function card(x, y, w, h) {
    setFill(colors.card);
    setDraw(colors.stroke);
    roundRect(x, y, w, h, 14, "FD");
  }

  const colGap = 12;
  const colW = (contentW - colGap) / 2;

  // Summary card (left)
  const summaryH = 168;
  card(margin, y, colW, summaryH);
  // Details card (right)
  card(margin + colW + colGap, y, colW, summaryH);

  // Card titles
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setText(colors.ink);
  doc.text("SUMMARY", margin + 14, y + 22);
  doc.text("BRIEF DETAILS", margin + colW + colGap + 14, y + 22);

  // Summary contents
  let yy = y + 34;
  yy = writeKeyValue(margin + 14, yy, "URL", report.url, colW - 28);
  yy = writeKeyValue(margin + 14, yy + 6, "Domain", report.domain, colW - 28);

  // Right: details
  let ry = y + 34;
  const rightX = margin + colW + colGap + 14;
  const rightMax = colW - 28;
  ry = writeKeyValue(rightX, ry, "Report ID", report.reportId, rightMax);
  ry = writeKeyValue(rightX, ry + 6, "Timestamp", report.timestamp, rightMax);
  ry = writeKeyValue(rightX, ry + 6, "Detection time", `${report.detectionTimeSeconds.toFixed(2)}s`, rightMax);

  // Score bar under cards
  y += summaryH + 14;
  card(margin, y, contentW, 68);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setText(colors.ink);
  doc.text("SECURITY SCORE", margin + 14, y + 24);

  // bar
  const barX = margin + 14;
  const barY = y + 34;
  const barW = contentW - 28;
  const barH = 12;
  setFill([241, 245, 249]);
  setDraw(colors.stroke);
  roundRect(barX, barY, barW, barH, 6, "FD");
  const fillW = (barW * clamp(report.score, 0, 100)) / 100;
  setFill(riskColor);
  roundRect(barX, barY, fillW, barH, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  setText(colors.muted);
  doc.text(`${report.score}/100`, margin + contentW - 14, y + 24, { align: "right" });

  // Signals + Recommendations
  y += 68 + 14;
  const bottomH = pageH - y - 54;
  const leftH = bottomH;
  const rightH2 = bottomH;
  card(margin, y, colW, leftH);
  card(margin + colW + colGap, y, colW, rightH2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setText(colors.ink);
  doc.text("SIGNALS", margin + 14, y + 22);
  doc.text("RECOMMENDATIONS", margin + colW + colGap + 14, y + 22);

  // Signals list (brief, advanced)
  const signals = [
    ...report.positives.map((p) => ({ tone: "safe", text: p })),
    ...report.warnings.map((w) => ({ tone: "warning", text: w })),
  ];

  const maxSignals = 10;
  const shown = signals.slice(0, maxSignals);
  const hidden = Math.max(0, signals.length - shown.length);

  let sy = y + 38;
  const sx = margin + 14;
  const sMaxW = colW - 28;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  setText(colors.ink);

  if (!shown.length) {
    setText(colors.muted);
    doc.text("No signals recorded.", sx, sy);
    sy += 14;
  } else {
    for (const s of shown) {
      const bulletColor = s.tone === "safe" ? colors.safe : colors.warn;
      setFill(bulletColor);
      doc.circle(sx + 4, sy - 3, 3, "F");
      setText(colors.ink);
      const wrapped = doc.splitTextToSize(s.text, sMaxW - 18);
      doc.text(wrapped, sx + 14, sy);
      sy += wrapped.length * 13 + 6;
      if (sy > y + leftH - 26) break;
    }
    if (hidden > 0 && sy <= y + leftH - 18) {
      setText(colors.muted);
      doc.text(`+ ${hidden} more…`, sx + 14, sy);
      sy += 14;
    }
  }

  // Recommendations (brief details)
  const rx = margin + colW + colGap + 14;
  let recY = y + 38;
  const recMaxW = colW - 28;
  const recos = [
    { k: "Action", v: report.recommendations.action },
    { k: "Verification", v: report.recommendations.verification },
    { k: "Credentials", v: report.recommendations.credentials },
  ];

  for (const r of recos) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    setText(colors.muted);
    doc.text(r.k.toUpperCase(), rx, recY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    setText(colors.ink);
    const wrapped = doc.splitTextToSize(r.v, recMaxW);
    doc.text(wrapped, rx, recY + 14);
    recY += 14 + wrapped.length * 13 + 10;
  }

  // Footer
  const footerY = pageH - 28;
  hr(footerY - 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  setText(colors.muted);
  doc.text("Generated by Web Application Vulnerability Scanner", margin, footerY);
  doc.text(`Report: ${report.reportId}`, pageW - margin, footerY, { align: "right" });

  doc.save(filename);
}

export function ReportCard({ report }) {
  const riskMeta = useMemo(() => {
    if (report.riskLevel === "safe") return { icon: "fa-circle-check", label: "Looks safe" };
    if (report.riskLevel === "warning") return { icon: "fa-triangle-exclamation", label: "Use caution" };
    return { icon: "fa-skull-crossbones", label: "High risk" };
  }, [report.riskLevel]);

  const filenameBase = useMemo(() => {
    const safeDomain = (report.domain || "report").replaceAll(/[^a-z0-9.-]/gi, "_");
    return `wav-scan_${safeDomain}_${report.reportId}`;
  }, [report.domain, report.reportId]);

  return (
    <section className="card reportCard">
      <div className="reportHead">
        <div>
          <div className="cardEyebrow">Results</div>
          <div className="reportTitle">
            <i className={`fa-solid ${riskMeta.icon}`} />
            <span>{riskMeta.label}</span>
          </div>
          <div className="reportSub">
            Risk level: <strong className={`risk risk--${report.riskLevel}`}>{report.riskLevel.toUpperCase()}</strong>
            {" · "}
            Score: <strong>{report.score}/100</strong>
            {" · "}
            {report.redFlagCount} red flags
          </div>
        </div>

        <div className="scoreBox">
          <div className={`scoreValue scoreValue--${report.riskLevel}`}>{report.score}</div>
          <div className="scoreLabel">/ 100</div>
        </div>
      </div>

      <div className="metaGrid">
        <div className="metaItem">
          <div className="metaKey">URL</div>
          <div className="metaVal">
            <code>{report.url}</code>
          </div>
        </div>
        <div className="metaItem">
          <div className="metaKey">Domain</div>
          <div className="metaVal">{report.domain}</div>
        </div>
        <div className="metaItem">
          <div className="metaKey">Detection time</div>
          <div className="metaVal">{report.detectionTimeSeconds.toFixed(2)}s</div>
        </div>
        <div className="metaItem">
          <div className="metaKey">Report ID</div>
          <div className="metaVal">{report.reportId}</div>
        </div>
      </div>

      <div className="bar">
        <div className="barTop">
          <span className="barLabel">Security score</span>
          <span className="barLabel">
            <strong>{report.score}/100</strong>
          </span>
        </div>
        <div className="barTrack">
          <div className={`barFill barFill--${report.riskLevel}`} style={{ width: `${report.score}%` }} />
        </div>
      </div>

      {(report.positives.length || report.warnings.length) && (
        <div className="signals">
          {report.positives.map((p) => (
            <div className="signal signal--positive" key={`p-${p}`}>
              <span className="signalIcon">
                <i className="fa-solid fa-circle-check" />
              </span>
              <span className="signalText">{p}</span>
            </div>
          ))}
          {report.warnings.map((w) => (
            <div className="signal signal--warning" key={`w-${w}`}>
              <span className="signalIcon">
                <i className="fa-solid fa-triangle-exclamation" />
              </span>
              <span className="signalText">{w}</span>
            </div>
          ))}
        </div>
      )}

      <div className="download">
        <div className="downloadTitle">
          <i className="fa-solid fa-download" /> Download report
        </div>
        <div className="downloadActions">
          <button
            type="button"
            className="btn"
            onClick={() => downloadJson(`${filenameBase}.json`, report)}
            title="Download as JSON"
          >
            <i className="fa-solid fa-file-code" /> JSON
          </button>
          <button
            type="button"
            className="btn btnPrimary"
            onClick={() => downloadPdf(`${filenameBase}.pdf`, report)}
            title="Download as PDF"
          >
            <i className="fa-solid fa-file-pdf" /> PDF
          </button>
        </div>
        <div className="downloadHint">Tip: attach the PDF to audit tickets or client reports.</div>
      </div>
    </section>
  );
}

