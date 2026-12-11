import sessionService from "../session.service.ts";

/**
 * Revokes a presented session, allowing missing or already removed sessions.
 *
 * @param token - The opaque token, if a valid signed cookie was presented.
 * @returns A promise that resolves after revocation when applicable.
 */
const logout = async (token: string | undefined) => {
  if (token) {
    await sessionService.remove(token);
  }
};

export default logout;
