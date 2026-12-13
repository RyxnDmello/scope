import ClientError from "@errors/ClientError";

/** Validates the public build-time API base without reading any private config. */
export const parseApiUrl = (value: string | undefined) => {
  try {
    const url = new URL(value ?? "");

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      /%|\\/.test(url.pathname)
    ) {
      throw new Error();
    }

    return url.href.replace(/\/+$/, "");
  } catch {
    throw new ClientError(
      "Configure a valid public API URL",
      "INVALID_CONFIG",
      "configuration",
    );
  }
};

let apiUrl: string | undefined;

export const getApiUrl = () => {
  apiUrl ??= parseApiUrl(process.env.NEXT_PUBLIC_API_URL);

  return apiUrl;
};
