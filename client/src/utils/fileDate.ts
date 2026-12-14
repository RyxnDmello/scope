export function formatFileDate(timestamp: string) {
  const date = new Date(timestamp);
  const day = date.getDate();
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? "th"
      : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[day % 10] ??
        "th");
  const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
    date,
  );
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${month} ${day}${suffix}, ${date.getFullYear()}, ${time}`;
}
