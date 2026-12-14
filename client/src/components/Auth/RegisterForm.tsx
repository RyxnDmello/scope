"use client";

import Link from "next/link";
import { MoveRight } from "lucide-react";

import useRegister from "@hooks/auth/useRegister";
import { registrationPasswordHelp } from "@validators/auth.validator";
import AuthField from "./AuthField";

export default function RegisterForm() {
  const { register, submitRegister, errors, error, isPending } = useRegister();

  return (
    <section className="auth-card" aria-labelledby="register-title">
      <h1 id="register-title">Create your workspace</h1>

      <p className="auth-description">
        Keep documents private. Ask questions with sources.
      </p>

      <form onSubmit={submitRegister} className="auth-form" noValidate>
        <AuthField
          id="name"
          label="Name"
          autoComplete="name"
          registration={register("name")}
          error={errors.name}
        />
        <AuthField
          id="email"
          label="Email"
          type="email"
          autoComplete="username"
          registration={register("email")}
          error={errors.email}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          registration={register("password")}
          error={errors.password}
          help={registrationPasswordHelp}
        />

        {error && (
          <p role="alert" className="auth-server-error">
            {error.message}
          </p>
        )}

        <button className="auth-submit" disabled={isPending}>
          {isPending ? "Creating account…" : "Create account"}
          <MoveRight aria-hidden="true" />
        </button>
      </form>

      <p className="auth-footer">
        Already registered? <Link href="/login">Log in</Link>
      </p>
    </section>
  );
}
