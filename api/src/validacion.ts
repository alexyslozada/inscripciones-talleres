// Formato práctico de email: parte local y dominio sin espacios ni "@" extra,
// y un dominio con al menos un punto y sin etiquetas vacías (p. ej. "a@b..com").
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function esEmailValido(email: string): boolean {
  return email.length <= 254 && EMAIL_RE.test(email);
}
