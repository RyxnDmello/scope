import auth from "./auth/auth";
import login from "./auth/login";
import logout from "./auth/logout";
import refresh from "./auth/refresh";
import register from "./auth/register";

const authService = {
  auth,
  login,
  logout,
  refresh,
  register,
};

export default authService;
