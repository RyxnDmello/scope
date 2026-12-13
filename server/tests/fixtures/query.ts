/** Models the operators used by production filters without null/missing coercion. */
export const matchesFilter = (
  record: object,
  filter: Record<string, unknown>,
): boolean =>
  Object.entries(filter).every(([key, value]) => {
    const actual = (record as Record<string, unknown>)[key];

    if (
      value &&
      typeof value === "object" &&
      !(value instanceof Date) &&
      !("toHexString" in value)
    ) {
      return Object.entries(value).every(([operator, operand]) => {
        if (operator === "$exists")
          return Object.hasOwn(record, key) === operand;
        if (operator === "$eq") return String(actual) === String(operand);
        if (operator === "$ne") return String(actual) !== String(operand);
        if (operator === "$in")
          return (operand as unknown[]).some(
            (item) => String(item) === String(actual),
          );
        throw new Error("Unsupported synthetic predicate " + operator);
      });
    }

    return actual instanceof Date && value instanceof Date
      ? actual.getTime() === value.getTime()
      : String(actual) === String(value);
  });

/** Supports awaited scalar queries plus explicit read concern/time bounds. */
export const scalarQuery = <T>(value: T) => {
  const promise = Promise.resolve(value);
  return Object.assign(promise, {
    maxTimeMS: () => scalarQuery(value),
    read: () => scalarQuery(value),
    readConcern: () => scalarQuery(value),
  });
};
