export const normalizeSmsText = (message: string): string =>
  message.replace(/\s+/g, " ").trim();

export const normalizeMatchText = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
