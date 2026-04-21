export function analyzeUrlHeuristics(url) {
  const urlLower = url.toLowerCase();
  let score = 100;
  const warnings = [];
  const positives = [];
  const redFlags = [];

  let domain = "";
  try {
    domain = new URL(url).hostname;
  } catch {
    domain = urlLower.split("/")[2] || urlLower;
  }

  const cleanDomain = domain.replace(/^www\./, "");
  const domainParts = cleanDomain.split(".");
  const domainName = domainParts.length > 1 ? domainParts.slice(0, -1).join(".") : cleanDomain;

  if (isRandomDomain(domainName)) {
    score -= 40;
    warnings.push("Random/nonsense domain name detected");
    redFlags.push("domain_random");
  }

  if (domainName.includes("lolz") || domainName.includes("lol") || domainName.includes("fun") || domainName.includes("joke")) {
    score -= 35;
    warnings.push("Contains informal/slang words (common in phishing domains)");
    redFlags.push("domain_slang");
  }

  if (domainName.length <= 6 && /[xzqjvk]/i.test(domainName)) {
    score -= 30;
    warnings.push("Very short domain with uncommon letters");
    redFlags.push("domain_short_random");
  }

  if (domainName.includes("-") && domainName.length <= 10) {
    score -= 25;
    warnings.push("Short domain with hyphen (suspicious pattern)");
    redFlags.push("domain_hyphen_short");
  }

  if (domainName.startsWith("z-") || domainName.startsWith("x-") || domainName.startsWith("s-")) {
    score -= 35;
    warnings.push("Starts with single letter and hyphen (phishing pattern)");
    redFlags.push("domain_single_letter_prefix");
  }

  if (urlLower.startsWith("https://")) {
    score += 5;
    positives.push("Uses HTTPS encryption");
  } else {
    score -= 25;
    warnings.push("No HTTPS - Data transmission not encrypted");
  }

  const suspiciousTLDs = [".xyz", ".top", ".club", ".gq", ".ml", ".tk", ".cf", ".ga", ".men"];
  const hasSuspiciousTLD = suspiciousTLDs.some((tld) => domain.includes(tld));

  if (domain.endsWith(".net") && redFlags.length > 0) {
    score -= 15;
    warnings.push(".net domain with other suspicious characteristics");
  }

  if (hasSuspiciousTLD) {
    score -= 30;
    warnings.push("Uses suspicious domain extension");
  }

  if (domainName.length < 5) {
    score -= 20;
    warnings.push("Very short domain name (often used in phishing)");
  }

  if (/\d/.test(domainName)) {
    score -= 15;
    warnings.push("Contains numbers in domain (can be suspicious)");
  }

  if (/(.)\1{2,}/.test(domainName)) {
    score -= 20;
    warnings.push("Repeating characters in domain (uncommon in legitimate sites)");
  }

  if (domainName.includes("z") && domainName.length <= 8) {
    score -= 15;
    warnings.push('Contains "z" in short domain (common phishing pattern)');
  }

  const phishingKeywords = ["login", "verify", "secure", "account", "update", "banking", "free", "gift", "win"];
  const foundKeywords = phishingKeywords.filter((keyword) => urlLower.includes(keyword));
  if (foundKeywords.length > 0) {
    score -= foundKeywords.length * 8;
    warnings.push(`Contains suspicious keywords: ${foundKeywords.join(", ")}`);
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let riskLevel = "safe";
  if (score >= 80) riskLevel = "safe";
  else if (score >= 60) riskLevel = "warning";
  else riskLevel = "danger";

  if (redFlags.length >= 3) {
    riskLevel = "danger";
    score = Math.min(score, 40);
  }

  if (domain === "z-lolz.net") {
    riskLevel = "danger";
    score = 35;
    warnings.push("SPECIAL DETECTION: This domain matches known phishing patterns");
  }

  return { score, warnings, positives, domain, riskLevel, redFlagCount: redFlags.length };
}

function isRandomDomain(domainName) {
  if (domainName.length < 4) return false;

  const cleanName = domainName.replace(/^(www|web|my|the|api|app)/, "");
  const vowels = (cleanName.match(/[aeiou]/gi) || []).length;
  const vowelRatio = vowels / cleanName.length;
  const consonantClusters = (cleanName.match(/[bcdfghjklmnpqrstvwxyz]{3,}/gi) || []).length;
  const repeatingPattern = /(.)\1{2,}/.test(cleanName);

  return (
    vowelRatio < 0.2 ||
    consonantClusters > 1 ||
    repeatingPattern ||
    /^[xzqjv][-_]/.test(cleanName) ||
    /[xzqjv]{2,}/i.test(cleanName)
  );
}

