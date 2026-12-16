// Public form identifier only. Never put a Resend API key in the browser.
export function formspreeEndpoint(id) {
  const value = typeof id === "string" ? id.trim() : "";
  return /^[a-zA-Z0-9]{5,40}$/.test(value)
    ? `https://formspree.io/f/${value}`
    : null;
}

// Loaded after hydration from the deployed web root, never from the JS bundle.
export async function loadInquiryEndpoint({ signal, fetcher = fetch } = {}) {
  try {
    const response = await fetcher("/runtime-config.json", {
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) return null;
    const config = await response.json();
    return formspreeEndpoint(config?.formspreeFormId);
  } catch {
    return null;
  }
}

export function validateInquiry(fields) {
  const errors = {};
  const description = String(fields?.description ?? '').trim();
  const name = String(fields?.name ?? '').trim();
  const phone = String(fields?.phone ?? '').trim();
  const email = String(fields?.email ?? '').trim();
  if (!description) errors.description = 'Enter a project description.';
  if (!name) errors.name = 'Enter your name.';
  if (!phone) errors.phone = 'Enter your phone number.';
  else {
    const main = phone.replace(/\s*(?:ext\.?|x|#)\s*\d{1,6}$/i, '').trim();
    const digits = main.replace(/\D/g, '');
    if (!/^\+?[\d().\s-]+$/.test(main) || digits.length < 7 || digits.length > 15) {
      errors.phone = 'Enter a valid phone number.';
    }
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}

export async function submitInquiry(
  endpoint,
  fields,
  trade,
  { signal, fetcher = fetch } = {},
) {
  if (
    !endpoint ||
    !/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]{5,40}$/.test(endpoint)
  ) {
    throw new Error("Online inquiries are not configured yet.");
  }
  if (Object.keys(validateInquiry(fields)).length)
    throw new Error("Check the required fields.");
  const body = {
    subject: "KT Quality Builders | New Project Inquiry",
  };
  const setOptionalField = (label, value) => {
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (trimmed) body[label] = trimmed;
  };

  body["Full Name"] = fields.name.trim();
  body.email = fields.email.trim();
  setOptionalField("Phone Number", fields.phone);
  const selectedTrades = trade
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  if (selectedTrades.length)
    body["Selected Trade Areas"] = selectedTrades.join(", ");
  setOptionalField("Project Location", fields.location);
  setOptionalField("Ideal Timing", fields.timing);
  body["Project Description"] = fields.description.trim();
  setOptionalField("_gotcha", fields._gotcha);
  const response = await fetcher(endpoint, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body, /* optional-email */ (key, value) => key === 'email' && typeof value === 'string' && !value.trim() ? undefined : value),
    signal,
    credentials: "omit",
    redirect: "error",
  });
  if (response.status === 429)
    throw new Error("Too many requests. Please wait a moment and try again.");
  if (!response.ok)
    throw new Error("Your inquiry could not be submitted. Please try again.");
  const result = await response.json();
  if (result?.ok !== true)
    throw new Error(
      "We could not confirm submission. Please contact us if you are unsure.",
    );
  return result;
}
