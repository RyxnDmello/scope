import User from "@models/user.model";

import { toPublicUser } from "@type/auth";

import ApiError from "@errors/ApiError";

/**
 * Retrieves an authenticated account using a public-field projection.
 *
 * @param uid - The server-established user ObjectId string.
 * @returns The serialized public user.
 * @throws An ApiError when the account no longer exists.
 */
const auth = async (uid: string) => {
  const dbUser = await User.findById(uid, {
    _id: 1,
    name: 1,
    email: 1,
  }).lean({
    versionKey: false,
  });

  if (!dbUser) {
    throw new ApiError("Authentication required", "UNAUTHORIZED");
  }

  return toPublicUser(dbUser);
};

export default auth;
