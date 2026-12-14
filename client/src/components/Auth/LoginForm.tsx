"use client";

import Link from "next/link";
import { MoveRight } from "lucide-react";

import useLogin from "@hooks/auth/useLogin";
import AuthField from "./AuthField";

export default function LoginForm() {
  const { register, submitLogin, errors, error, isPending } = useLogin();

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <h1 id="login-title">Welcome back</h1>

      <p className="auth-description">
        Log in to your private document workspace.
      </p>

      <form onSubmit={submitLogin} className="auth-form" noValidate>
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
          autoComplete="current-password"
          registration={register("password")}
          error={errors.password}
        />

        {error && (
          <p role="alert" className="auth-server-error">
            {error.message}
          </p>
        )}

        <button className="auth-submit" disabled={isPending}>
          {isPending ? "Logging in…" : "Log in"}
          <MoveRight aria-hidden="true" />
        </button>
      </form>

      <p className="auth-footer">
        New to Scope? <Link href="/register">Create an account</Link>
      </p>
    </section>
  );
}
