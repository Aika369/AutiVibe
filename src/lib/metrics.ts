/**
 * Centre metrics, as defined in the adoption plan (docs/VALIDATION.md).
 * Pure functions over plain rows so they can be unit-tested and so a
 * director can be shown exactly how each number is calculated.
 */
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export interface MetricChild {
  id: string;
  status: string;
  activatedAt: Date | null;
}
export interface MetricLog {
  childId: string;
  doneAt: Date;
}
export interface MetricMessage {
  childId: string;
  authorSide: "family" | "specialist";
  createdAt: Date;
}

export interface CentreMetrics {
  activeChildren: number;
  awaitingConsent: number;
  /** Activated = first home activity logged within 7 days of joining. */
  activationRate: number | null;
  medianHoursToFirstValue: number | null;
  /** Share of active families who logged at least once in the last 7 days. */
  weeklyEngagement: number | null;
  medianCompletionsPerEngagedFamily: number | null;
  retention4w: number | null;
  retention12w: number | null;
  medianResponseHours: number | null;
  familyMessagesWaitingOver24h: number;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

const share = (num: number, den: number) => (den === 0 ? null : num / den);

/** Was the family active during week `week` (1-based) after activation? */
function activeInWeek(logs: MetricLog[], activatedAt: Date, week: number): boolean {
  const from = activatedAt.getTime() + (week - 1) * 7 * DAY;
  const to = from + 7 * DAY;
  return logs.some((l) => l.doneAt.getTime() >= from && l.doneAt.getTime() < to);
}

export function computeCentreMetrics(
  data: { children: MetricChild[]; logs: MetricLog[]; messages: MetricMessage[] },
  now = new Date(),
): CentreMetrics {
  const active = data.children.filter((c) => c.status === "active" && c.activatedAt);
  const logsByChild = new Map<string, MetricLog[]>();
  for (const l of data.logs) (logsByChild.get(l.childId) ?? logsByChild.set(l.childId, []).get(l.childId)!).push(l);
  for (const list of logsByChild.values()) list.sort((a, b) => a.doneAt.getTime() - b.doneAt.getTime());

  // Activation and time to first value: only families who joined ≥ 7 days ago can be judged.
  const judged = active.filter((c) => now.getTime() - c.activatedAt!.getTime() >= 7 * DAY);
  const activated = judged.filter((c) => {
    const first = logsByChild.get(c.id)?.[0];
    return first && first.doneAt.getTime() - c.activatedAt!.getTime() <= 7 * DAY;
  });
  const ttfv = active
    .map((c) => {
      const first = logsByChild.get(c.id)?.[0];
      return first ? Math.max(0, (first.doneAt.getTime() - c.activatedAt!.getTime()) / HOUR) : null;
    })
    .filter((v): v is number => v !== null);

  const weekAgo = now.getTime() - 7 * DAY;
  const recentCounts = active
    .map((c) => (logsByChild.get(c.id) ?? []).filter((l) => l.doneAt.getTime() >= weekAgo).length)
    .filter((n) => n > 0);

  const cohort = (weeks: number) => active.filter((c) => now.getTime() - c.activatedAt!.getTime() >= weeks * 7 * DAY);
  const retention = (weeks: number) => {
    const group = cohort(weeks);
    return share(group.filter((c) => activeInWeek(logsByChild.get(c.id) ?? [], c.activatedAt!, weeks)).length, group.length);
  };

  // Response time: each family message is answered by the next specialist message in the same thread.
  const threads = new Map<string, MetricMessage[]>();
  for (const m of data.messages) (threads.get(m.childId) ?? threads.set(m.childId, []).get(m.childId)!).push(m);
  const responseHours: number[] = [];
  let waiting = 0;
  for (const thread of threads.values()) {
    thread.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    let pending: Date | null = null; // first unanswered family message
    for (const m of thread) {
      if (m.authorSide === "family") pending ??= m.createdAt;
      else if (pending) {
        responseHours.push((m.createdAt.getTime() - pending.getTime()) / HOUR);
        pending = null;
      }
    }
    if (pending && now.getTime() - pending.getTime() > 24 * HOUR) waiting += 1;
  }

  return {
    activeChildren: active.length,
    awaitingConsent: data.children.filter((c) => c.status === "awaiting_consent").length,
    activationRate: share(activated.length, judged.length),
    medianHoursToFirstValue: median(ttfv),
    weeklyEngagement: share(recentCounts.length, active.length),
    medianCompletionsPerEngagedFamily: median(recentCounts),
    retention4w: retention(4),
    retention12w: retention(12),
    medianResponseHours: median(responseHours),
    familyMessagesWaitingOver24h: waiting,
  };
}
