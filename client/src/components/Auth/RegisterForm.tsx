"use client";

import Link from "next/link";

import useRegister from "@hooks/auth/useRegister";

export default function RegisterForm() {
  const { register, submitRegister, errors, error, isPending } = useRegister();

  return (
    <section className="auth-card" aria-labelledby="register-title">
      <h1 id="register-title" className="text-2xl font-semibold">
        Create your workspace
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        Keep documents private. Ask questions with sources.
      </p>

      <form onSubmit={submitRegister} className="mt-8 space-y-5" noValidate>
        <div>
          <label htmlFor="name">Name</label>

          <input
            id="name"
            autoComplete="name"
            {...register("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />

          {errors.name && (
            <p id="name-error" role="alert" className="field-error">
              {errors.name.message}
            </p>
          )}
        </div>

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
            autoComplete="new-password"
            {...register("password")}
            aria-invalid={!!errors.password}
            aria-describedby="password-help password-error"
          />

          <p id="password-help" className="mt-2 text-xs text-muted-foreground">
            Use 15-128 characters. Spaces are preserved.
          </p>

          <p
            id="password-error"
            role={errors.password ? "alert" : undefined}
            className="field-error"
          >
            {errors.password?.message}
          </p>
        </div>

        {error && (
          <p role="alert" className="field-error">
            {error.message}
          </p>
        )}

        <button className="button w-full" disabled={isPending}>
          {isPending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          href="/login"
          className="text-foreground underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </section>
  );
}
