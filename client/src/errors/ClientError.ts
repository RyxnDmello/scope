export type ClientErrorKind =
  | "api"
  | "network"
  | "aborted"
  | "session"
  | "protocol"
  | "validation"
  | "configuration";

/** Safe application error; raw transport/provider exceptions never reach UI. */
export default class ClientError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly kind: ClientErrorKind,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ClientError";
  }
}

export const abortedError = () =>
  new ClientError("Operation canceled", "ABORTED", "aborted");

export const protocolError = () =>
  new ClientError(
    "Response could not be validated",
    "INVALID_RESPONSE",
    "protocol",
  );

export const safeError = (error: unknown): ClientError => {
  if (error instanceof ClientError) {
    return error;
  }

  return new ClientError(
    "Service could not be reached",
    "NETWORK_ERROR",
    "network",
  );
};
