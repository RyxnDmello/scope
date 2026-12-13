/** Static validation messages that may safely cross the public API boundary. */
export const VALIDATION_MESSAGES = {
  NAME_TYPE: "Name Must Be A String",
  NAME_REQUIRED: "Name Must Be Provided",
  NAME_LENGTH: "Name Must Contain Between 1 And 100 Characters",
  EMAIL_TYPE: "Email Must Be A String",
  EMAIL_REQUIRED: "Email Must Be Provided",
  EMAIL_INVALID: "Email Must Be A Valid Email Address",
  EMAIL_LENGTH: "Email Must Be At Most 254 Characters",
  PASSWORD_TYPE: "Password Must Be A String",
  PASSWORD_LOGIN_MIN: "Password Must Be Provided",
  PASSWORD_REGISTER_MIN: "Password Must Contain At Least 15 Characters",
  PASSWORD_MAX: "Password Must Be At Most 128 Characters",
} as const;
