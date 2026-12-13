/** Exact approved resource routes only; URL shape never grants access. */
export const safeDestination = (value: unknown): string => {
  if (
    typeof value === "string" &&
    /^\/(?:files\/[a-fA-F0-9]{24}|projects\/[a-fA-F0-9]{24}(?:\/ask)?)$/.test(
      value,
    )
  ) {
    return value;
  }

  return "/";
};
