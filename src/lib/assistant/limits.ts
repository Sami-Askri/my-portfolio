// Simple in-memory limits. Each server instance keeps its own counts, so this
// slows abuse down but is not a hard cap: set a spend limit in the Claude Console.
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const PER_MINUTE = 8;
const PER_DAY = 40;
const TOTAL_PER_DAY = 400;

const seen = new Map<string, number[]>();
let total = { start: 0, n: 0 };

/** True if this visitor may use the model now. Counts the call when it is allowed. */
export function allow(ip: string, now = Date.now()) {
  if (now - total.start > DAY) {
    total = { start: now, n: 0 };
    seen.clear();
  }
  const hits = (seen.get(ip) ?? []).filter((t) => now - t < DAY);
  const recent = hits.filter((t) => now - t < MINUTE).length;
  if (
    recent >= PER_MINUTE ||
    hits.length >= PER_DAY ||
    total.n >= TOTAL_PER_DAY
  )
    return false;
  hits.push(now);
  seen.set(ip, hits);
  total.n++;
  return true;
}
