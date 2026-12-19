const DAY_MS = 24 * 60 * 60 * 1000;

export const formatDate = (date, month = "short") =>
  new Date(date).toLocaleDateString("en-ZA", {
    day: "numeric",
    month,
    year: "numeric",
  });

// Whole days from today until a date such as "2026-12-24".
export const countDaysUntil = (date) =>
  Math.round(
    (new Date(`${date}T00:00:00`) - new Date().setHours(0, 0, 0, 0)) / DAY_MS,
  );

export const describeTimeSince = (date) => {
  const minutes = Math.floor((Date.now() - new Date(date)) / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 1) return "just now";
  if (hours < 1) return `${minutes} min ago`;
  if (days < 1) return `${hours} h ago`;
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(date);
};
