"use client";

import Link from "next/link";

import useLogin from "@hooks/auth/useLogin";

export default function LoginForm() {
  const { register, submitLogin, errors, error, isPending } = useLogin();

  return (
    <section className="auth-card" aria-labelledby="login-title">
      <h1 id="login-title" className="text-2xl font-semibold">
        Welcome back
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        Log in to your private document workspace.
      </p>

      <form onSubmit={submitLogin} className="mt-8 space-y-5" noValidate>
        <div>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            autoComplete="username"
            {...register("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />

          {errors.email && (
            <p id="email-error" role="alert" className="field-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
          />

          {errors.password && (
            <p id="password-error" role="alert" className="field-error">
              {errors.password.message}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="field-error">
            {error.message}
          </p>
        )}

        <button className="button w-full" disabled={isPending}>
          {isPending ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        New to Scope?{" "}
        <Link
          href="/register"
          className="text-foreground underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </section>
  );
}
