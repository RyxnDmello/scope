/** Canonical project updatedAt, formatted in the browser's local timezone. */
export const formatProjectDate = (
  timestamp: string,
  now = new Date(),
): string => {
  const date = new Date(timestamp);
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  ) {
    return "Today, " + time;
  }

  const day = date.getDate();
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? "th"
      : day % 10 === 1
        ? "st"
        : day % 10 === 2
          ? "nd"
          : day % 10 === 3
            ? "rd"
            : "th";
  const month = new Intl.DateTimeFormat("en", { month: "short" }).format(date);
  const year =
    date.getFullYear() !== now.getFullYear() ? " " + date.getFullYear() : "";
  return day + suffix + " " + month + year + ", " + time;
};
