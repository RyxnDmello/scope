/** Only the four approved application routes may be return destinations. */
export const safeDestination = (value: unknown): string => {
  if (typeof value === "string" && /^\/files\/[a-fA-F0-9]{24}$/.test(value)) {
    return value;
  }

  return "/";
};
