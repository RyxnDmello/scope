import auth from "./auth/auth.ts";
import login from "./auth/login.ts";
import refresh from "./auth/refresh.ts";
import register from "./auth/register.ts";
import logout from "./auth/logout.ts";

/**
 * Groups the functional authentication operations used by HTTP controllers.
 */
export default { auth, login, refresh, register, logout };
