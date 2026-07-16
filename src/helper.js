import {
  HELPER_TIMEOUT_MS,
  HELPER_URL,
  TRUSTED_CONFIDENCE
} from "./config.js";

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeHelperData(data) {
  const confidence = Number(data?.confidence);

  return {
    vertical: cleanString(data?.vertical),
    companyType: cleanString(data?.companyType),
    operatingRegions: cleanStringArray(data?.operatingRegions),
    supportMotion: cleanString(data?.supportMotion),
    isCryptoRelated:
      typeof data?.isCryptoRelated === "boolean"
        ? data.isCryptoRelated
        : null,
    kycAmlIntensity: cleanString(data?.kycAmlIntensity),
    likelyTicketDrivers: cleanStringArray(data?.likelyTicketDrivers),
    complianceThemes: cleanStringArray(data?.complianceThemes),
    confidence: Number.isFinite(confidence) ? confidence : null
  };
}

export async function getCompanyAnalysis(companyName) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HELPER_TIMEOUT_MS);

  try {
    const response = await fetch(HELPER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: companyName }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Helper returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const analysis = normalizeHelperData(data);

    const trusted =
      analysis.confidence !== null &&
      analysis.confidence >= TRUSTED_CONFIDENCE;

    return {
      status: trusted ? "trusted" : "low-confidence",
      analysis,
      reason: trusted
        ? `Helper confidence is ${analysis.confidence}.`
        : `Helper confidence is ${analysis.confidence ?? "missing"}.`
    };
  } catch (error) {
    return {
      status: "unavailable",
      analysis: null,
      reason:
        error.name === "AbortError"
          ? `Helper timed out after ${HELPER_TIMEOUT_MS}ms.`
          : error.message
    };
  } finally {
    clearTimeout(timeout);
  }
}