const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL?.replace(/\/+$/, "");

const LOCATION_SCOPES = new Set(["body", "query", "path", "header", "cookie"]);

function humanizeFieldKey(fieldKey) {
  const normalized = String(fieldKey ?? "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  if (!normalized) return "";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getIssueFieldLabel(loc) {
  if (!Array.isArray(loc)) return "";
  const fieldSegments = loc.filter(
    (part) => typeof part === "string" && !LOCATION_SCOPES.has(part),
  );
  if (fieldSegments.length === 0) return "";
  return humanizeFieldKey(fieldSegments[fieldSegments.length - 1]);
}

export function formatApiErrorDetail(detail, status) {
  if (Array.isArray(detail)) {
    return detail
      .map((issue) => {
        if (!issue || typeof issue !== "object") return JSON.stringify(issue);
        const rawMessage = typeof issue.msg === "string" ? issue.msg.trim() : "";
        if (!rawMessage) return JSON.stringify(issue);
        const cleanedMessage = rawMessage.replace(/^Value error,\s*/i, "");
        const fieldLabel = getIssueFieldLabel(issue.loc);
        if (!fieldLabel) return cleanedMessage;
        if (/^String\s+/i.test(cleanedMessage)) {
          return cleanedMessage.replace(/^String\s+/i, `${fieldLabel} `);
        }
        if (cleanedMessage.toLowerCase().startsWith(fieldLabel.toLowerCase())) {
          return cleanedMessage;
        }
        return `${fieldLabel}: ${cleanedMessage}`;
      })
      .join("; ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return `Request failed with status ${status}.`;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, { token, ...options } = {}) {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  const contentType = response.headers.get("content-type") || "";
  const result =
    response.status === 204
      ? null
      : contentType.includes("application/json")
        ? await response.json()
        : await response.text();

  if (!response.ok) {
    const detail =
      result && typeof result === "object" ? result.detail : result;
    const message = formatApiErrorDetail(detail, response.status);

    throw new ApiError(message, response.status);
  }

  return result;
}
