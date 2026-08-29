export function normalizePhone(phone) {
  return (phone || "").replace(/[^\d+]/g, "");
}

export function normalizeEmail(email) {
  return email ? email.trim().toLowerCase() : null;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Telegram исторически сохранялся то с "@", то без — сравниваем без учёта
// регистра и необязательного "@" в начале, не трогая формат хранения.
export function telegramMatch(telegram) {
  const stripped = (telegram || "").trim().replace(/^@+/, "");
  if (!stripped) return null;
  return { $regex: new RegExp(`^@?${escapeRegExp(stripped)}$`, "i") };
}
