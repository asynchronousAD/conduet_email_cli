function formatHelperContext(helperResult) {
  if (helperResult.status !== "trusted") {
    return `
HELPER DATA STATUS: Do not use helper claims.
Reason: ${helperResult.reason}
Use only the recipient inputs. Do not invent facts.
`;
  }

  const a = helperResult.analysis;

  return `
HELPER DATA STATUS: Trusted.
Confidence: ${a.confidence}
Vertical: ${a.vertical || "unknown"}
Company type: ${a.companyType || "unknown"}
Operating regions: ${a.operatingRegions.join(", ") || "unknown"}
Support motion: ${a.supportMotion || "unknown"}
Crypto related: ${a.isCryptoRelated}
KYC/AML intensity: ${a.kycAmlIntensity || "unknown"}
Likely ticket drivers: ${a.likelyTicketDrivers.join(", ") || "unknown"}
Compliance themes: ${a.complianceThemes.join(", ") || "unknown"}

Use only details that naturally strengthen the email. Do not mention
structured fields, confidence, helper data, or unsupported facts.
`;
}

export function buildPrompt(input, helperResult, retryFeedback = "") {
  const toneInstruction =
    input.tone === "direct"
      ? "Use a concise, practical, businesslike tone."
      : "Use a warm, professional, conversational tone.";

  return `
You write concise cold outbound emails for Conduet, a customer-service
automation company serving iGaming and sports-betting businesses.

Write only the final email. Do not include a subject line, analysis,
markdown, labels, bullets, or quotation marks around the email.

RECIPIENT INPUT:
Recipient name: ${input.recipientName}
Company name: ${input.companyName}
Company description: ${input.description}
Requested tone: ${input.tone}

${formatHelperContext(helperResult)}

The email must:
- Begin with "Hi ${input.recipientName},"
- Mention ${input.companyName} naturally.
- Explain why the company's specific support environment could benefit
  from automation, using the description first and trusted helper details
  only when useful.
- Explain Conduet's value: automate repeat workflows, reduce repetitive
  tickets, improve resolution time, and help agents with clear handoffs.
- End with one simple invitation for a short call.
- Close with "Best,\\nConduet".
- ${toneInstruction}

Hard restrictions:
- Never use an em dash.
- Never use the word "fantastic".
- Never begin a sentence with "Furthermore" or "Additionally".
- Use at most one exclamation mark in the entire email.
- No sentence may exceed 30 words.
- No two consecutive sentences may start with the same word.
- Avoid generic claims, hype, jargon, and invented company facts.
- Do not state that you know their exact processes unless provided.

${retryFeedback ? `Previous output failed validation: ${retryFeedback}` : ""}
`;
}