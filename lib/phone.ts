const SINGAPORE_PHONE_REGEX = /^\d{8}$/;

export function normalizeSingaporePhone(value: string) {
  return value.replace(/\D+/g, "").slice(0, 8);
}

export function isValidSingaporePhone(value: string) {
  return SINGAPORE_PHONE_REGEX.test(normalizeSingaporePhone(value));
}
