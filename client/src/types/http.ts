export type RequestPolicy = "public" | "protected" | "cookie";

export type RequestMethod = "GET" | "POST" | "PATCH" | "DELETE";

export interface RequestOptions<T> {
  method: RequestMethod;
  policy: RequestPolicy;
  status: number;
  body?: BodyInit;
  json?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  parse: (response: Response, signal: AbortSignal) => Promise<T>;
}

export type ApiRequest = <T>(
  path: string,
  options: RequestOptions<T>,
) => Promise<T>;
