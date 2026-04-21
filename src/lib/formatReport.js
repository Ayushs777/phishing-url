export function formatReport({ url, analysis, detectionTimeSeconds }) {
  const reportId = `WAV-${Date.now().toString().slice(-8)}`;
  const timestamp = new Date().toLocaleString();

  const recommendations = {
    action:
      analysis.riskLevel === "danger"
        ? "Do not visit this website"
        : analysis.riskLevel === "warning"
          ? "Proceed only with extreme caution"
          : "Proceed with normal caution",
    verification: analysis.riskLevel === "danger" ? "Treat as suspicious" : "Verify via official channels",
    credentials: analysis.riskLevel === "danger" ? "Never enter information" : "Only on verified domains",
  };

  return {
    product: "Web Application Vulnerability Scanner",
    reportId,
    timestamp,
    url,
    domain: analysis.domain,
    score: analysis.score,
    riskLevel: analysis.riskLevel,
    redFlagCount: analysis.redFlagCount ?? 0,
    positives: analysis.positives ?? [],
    warnings: analysis.warnings ?? [],
    detectionTimeSeconds,
    recommendations,
  };
}

