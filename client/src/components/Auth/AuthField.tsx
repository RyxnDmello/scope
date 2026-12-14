"use client";

import { useState } from "react";
import type { InputHTMLAttributes } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { CircleAlert, Eye, EyeOff } from "lucide-react";

interface AuthFieldProps {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  autoComplete: string;
  help?: string;
}

export default function AuthField({
  id,
  label,
  registration,
  error,
  type = "text",
  autoComplete,
  help,
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const invalid = !!error;
  const description = invalid ? id + "-error" : help ? id + "-help" : undefined;
  return (
    <div
      className="auth-field"
      data-invalid={invalid || undefined}
      data-password={password || undefined}
    >
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-shell">
        <input
          id={id}
          type={password && visible ? "text" : type}
          autoComplete={autoComplete}
          spellCheck={false}
          {...registration}
          aria-invalid={invalid}
          aria-describedby={description}
        />
        <div className="auth-input-actions">
          {password && (
            <button
              type="button"
              className="auth-password-toggle"
              aria-label={visible ? "Hide password" : "Show password"}
              aria-pressed={visible}
              aria-controls={id}
              onClick={() => setVisible((current) => !current)}
            >
              {visible ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </button>
          )}
          <CircleAlert className="auth-error-icon" aria-hidden="true" />
        </div>
      </div>
      <div className="auth-field-feedback">
        {invalid ? (
          <p id={id + "-error"} className="auth-field-error">
            {error.message}
          </p>
        ) : help ? (
          <p id={id + "-help"}>{help}</p>
        ) : null}
      </div>
    </div>
  );
}
