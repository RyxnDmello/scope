import { z } from "zod";

import ClientError, { protocolError } from "@errors/ClientError";

export const errorSchema = z.strictObject({
  error: z.string().min(1).max(2000),
  code: z.string().regex(/^[A-Z][A-Z0-9_]{0,79}$/),
});

export const validateInput = <T>(schema: z.ZodType<T>, input: unknown): T => {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new ClientError(
      "Check the supplied fields",
      "VALIDATION_ERROR",
      "validation",
    );
  }

  return result.data;
};

export const parseJson =
  <T>(schema: z.ZodType<T>) =>
  async (response: Response): Promise<T> => {
    if (
      response.headers.get("content-type")?.split(";")[0].trim() !==
      "application/json"
    ) {
      throw protocolError();
    }

    try {
      const result = schema.safeParse(await response.json());

      if (!result.success) {
        throw protocolError();
      }

      return result.data;
    } catch {
      throw protocolError();
    }
  };

export const parseEmpty = async (response: Response): Promise<void> => {
  if (response.status !== 204 || (await response.text()) !== "") {
    throw protocolError();
  }
};
