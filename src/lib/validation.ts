export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

export function sanitizeMultiline(value: unknown, maxLen = 2000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidHttpUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function extractYouTubeId(input: string): string {
  const raw = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace("/", "").slice(0, 11);
    }
    const v = url.searchParams.get("v");
    if (v) return v.slice(0, 11);
    const parts = url.pathname.split("/").filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts");
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1].slice(0, 11);
    }
  } catch {
    // ignore
  }
  return "";
}

export function extractInstagramReelId(input: string): string {
  const match = input.match(/instagram\.com\/(?:reel|p)\/([a-zA-Z0-9_-]+)/i);
  return match ? match[1] : "";
}

export function extractGoogleDriveFolderId(input: string): string {
  const trimmed = input.trim();
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{15,})/);
  if (folderMatch) return folderMatch[1];
  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) return trimmed;
  return "";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ALLOWED_SERVICES = [
  "Wedding Shoot",
  "Pre-Wedding Shoot",
  "Product Shoot",
  "Social Media Management",
  "Filmmaking",
  "Documentary",
  "Podcast Shoot",
  "Corporate Event",
  "Birthday Event",
  "College Event",
  "Other Event",
] as const;

export function validateBookingPayload(body: Record<string, unknown>) {
  const fullName = sanitizeText(body.full_name, 120);
  const mobileNumber = sanitizeText(body.mobile_number, 30);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const serviceType = sanitizeText(body.service_type, 80);
  const eventDate = sanitizeText(body.event_date, 40);
  const eventLocation = sanitizeText(body.event_location, 180);
  const eventDescription = sanitizeMultiline(body.event_description, 2000);
  const estimatedBudget = sanitizeText(body.estimated_budget, 100);
  const additionalRequirements = sanitizeMultiline(body.additional_requirements, 1500);
  const honeypot = sanitizeText(body.website_url, 100);
  const humanAnswer = Number(body.human_check_answer);
  const humanExpected = Number(body.human_check_expected);

  if (honeypot) {
    return { ok: false as const, error: "Spam submission rejected." };
  }
  if (!Number.isFinite(humanAnswer) || !Number.isFinite(humanExpected) || humanAnswer !== humanExpected) {
    return { ok: false as const, error: "Please complete the anti-spam verification calculation." };
  }
  if (fullName.length < 2) {
    return { ok: false as const, error: "Please enter your full name." };
  }
  if (!isValidPhone(mobileNumber)) {
    return { ok: false as const, error: "Please enter a valid 10–15 digit mobile number." };
  }
  if (!isValidEmail(email)) {
    return { ok: false as const, error: "Please enter a valid email address." };
  }
  if (!serviceType) {
    return { ok: false as const, error: "Please select a service type." };
  }
  if (!eventDate) {
    return { ok: false as const, error: "Please select an event date." };
  }
  if (eventLocation.length < 2) {
    return { ok: false as const, error: "Please specify the event location." };
  }
  if (eventDescription.length < 10) {
    return { ok: false as const, error: "Please describe your event vision (at least 10 characters)." };
  }

  return {
    ok: true as const,
    data: {
      full_name: fullName,
      mobile_number: mobileNumber,
      email,
      service_type: serviceType,
      event_date: eventDate,
      event_location: eventLocation,
      event_description: eventDescription,
      estimated_budget: estimatedBudget,
      additional_requirements: additionalRequirements,
    },
  };
}

export function validateFeedbackPayload(body: Record<string, unknown>) {
  const customerName = sanitizeText(body.customer_name, 100);
  const rating = Number(body.rating);
  const serviceCategory = sanitizeText(body.service_category, 80);
  const message = sanitizeMultiline(body.message, 1200);
  const honeypot = sanitizeText(body.website_url, 100);

  if (honeypot) {
    return { ok: false as const, error: "Spam submission rejected." };
  }
  if (customerName.length < 2) {
    return { ok: false as const, error: "Please enter your name." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false as const, error: "Please select a rating between 1 and 5 stars." };
  }
  if (message.length < 10) {
    return { ok: false as const, error: "Please share at least 10 characters of feedback." };
  }

  return {
    ok: true as const,
    data: {
      customer_name: customerName,
      rating,
      service_category: serviceCategory,
      message,
    },
  };
}
