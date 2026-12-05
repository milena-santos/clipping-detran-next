const SAO_PAULO = "America/Sao_Paulo";

export function civilDateInSaoPaulo(instant: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SAO_PAULO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

export function formatInstantInSaoPaulo(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SAO_PAULO,
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function shiftCivilDate(day: string, deltaDays: number): string {
  const [year, month, dayOfMonth] = day.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth));
  date.setUTCDate(date.getUTCDate() + deltaDays);
  const yyyy = String(date.getUTCFullYear());
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatCivilDatePt(day: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${day}T12:00:00Z`));
}

export function eachCivilDateInRange(from: string, to: string): string[] {
  if (from > to) {
    return eachCivilDateInRange(to, from);
  }
  const days: string[] = [];
  let cursor = from;
  while (cursor <= to) {
    days.push(cursor);
    cursor = shiftCivilDate(cursor, 1);
  }
  return days;
}

export function daysBetweenCivil(from: string, to: string): number {
  return eachCivilDateInRange(from, to).length;
}
