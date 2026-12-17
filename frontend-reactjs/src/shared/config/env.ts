function normalizeBaseUrl(url?: string): string {
  const trimmed = url?.trim() ?? "";
  if (!trimmed) return "";
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
}

function isHttpUrl(url?: string): boolean {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

function resolveApiBaseUrl(): string {
  const devUrl = import.meta.env.VITE_BASE_URL;
  const prodUrl = import.meta.env.VITE_PRODUCTION_URL;

  const selected = import.meta.env.PROD && isHttpUrl(prodUrl) ? prodUrl : devUrl;
  return normalizeBaseUrl(selected);
}

export const ENV = {
  API_BASE_URL: resolveApiBaseUrl(),
  IS_PROD: import.meta.env.PROD,
  EMAILJS: {
    SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() ?? "",
    TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() ?? "",
    PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() ?? "",
  },
} as const;

export function getApiBaseUrl(): string {
  if (!ENV.API_BASE_URL) {
    throw new Error("VITE_BASE_URL belum dikonfigurasi");
  }
  return ENV.API_BASE_URL;
}
