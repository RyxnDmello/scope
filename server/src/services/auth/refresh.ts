import sessionService from "../session.service.ts";

/**
 * Delegates single-use session rotation to the session service.
 *
 * @param token - The validated opaque token from a signed cookie.
 * @returns Replacement tokens and public account data.
 */
const refresh = (token: string) => sessionService.refresh(token);

export default refresh;
