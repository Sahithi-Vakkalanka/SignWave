import { computeAnalytics } from "./stats";

// Pass one user's attempts (from the assessment module) to get real numbers.
// Without them, the sample values from the mockup are shown.
export const getAnalytics = async (days, attempts) => attempts?.length ? computeAnalytics(attempts, days) : {
  stats: { accuracy: 88, accuracyChange: 5, minutes: 750, minutesChange: 120, streak: 14, streakChange: 2 },
  progress: {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    y: [52, 58, 64, 74, 83, 81, 82, 86, 93, 94, 98, 100],
    tickvals: [0, 2, 4, 6, 8, 10], ticktext: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sun"],
  },
  topics: [
    { name: "Basic Signs", score: 95, color: "#ffa53b" },
    { name: "Daily Words", score: 78, color: "#2fbf7b" },
    { name: "Sentences", score: 65, color: "#2fa3e8" },
  ],
};

const API = `http://${window.location.hostname || "localhost"}:8001/api/settings`;

const request = async (options) => {
  const res = await fetch(API, options);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};
export const loadSettings = () => request();
export const saveSettings = (s) =>
  request({ method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
