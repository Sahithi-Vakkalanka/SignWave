// attempts: one user's records, e.g. { topic: "Basic Signs", score: 85, seconds: 120, date: "2026-12-31" }
const DAY = 86400000;
const num = (date) => Math.floor(Date.parse(date) / DAY); // whole days since 1970
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY; };
const avg = (list) => (list.length ? Math.round(list.reduce((s, a) => s + a.score, 0) / list.length) : 0);
const time = (list) => Math.round(list.reduce((s, a) => s + a.seconds, 0) / 60);

// Consecutive practice days ending on `end` (or the day before it)
const streakAt = (active, end) => {
  let d = active.has(end) ? end : end - 1, n = 0;
  while (active.has(d)) { n++; d--; }
  return n;
};

export function computeAnalytics(attempts, days) {
  const now = today();
  const between = (from, to) => attempts.filter((a) => num(a.date) > from && num(a.date) <= to);
  const current = between(now - days, now);
  const previous = between(now - 2 * days, now - days);
  const active = new Set(attempts.map((a) => num(a.date)));

  const dates = [...new Set(current.map((a) => num(a.date)))].sort((a, b) => a - b);
  const labels = dates.map((d) => new Date(d * DAY).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }));
  const x = dates.map((_, i) => i);
  const step = Math.max(1, Math.ceil(dates.length / 7));

  const colors = { "Basic Signs": "#ffa53b", "Daily Words": "#2fbf7b", Sentences: "#2fa3e8" };
  const topics = [...new Set(current.map((a) => a.topic))]
    .map((name) => ({ name, score: avg(current.filter((a) => a.topic === name)), color: colors[name] || "#6c3ce9" }))
    .sort((a, b) => b.score - a.score);

  return {
    stats: {
      accuracy: avg(current),
      accuracyChange: previous.length ? avg(current) - avg(previous) : 0,
      minutes: time(current),
      minutesChange: time(current) - time(previous),
      streak: streakAt(active, now),
      streakChange: streakAt(active, now) - streakAt(active, now - 7),
    },
    progress: {
      x, y: dates.map((d) => avg(current.filter((a) => num(a.date) === d))),
      tickvals: x.filter((i) => i % step === 0), ticktext: labels.filter((_, i) => i % step === 0),
    },
    topics,
  };
}
