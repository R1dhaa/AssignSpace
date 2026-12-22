import { useState, type FormEvent } from "react";
import { login } from "./session";
import type { Account, Role, Session } from "./types";

interface AuthPageProps {
  accounts: Account[];
  onLogin: (session: Session) => void;
  onRegister: (account: Account) => boolean;
}

type AuthMode = "login" | "register";

export default function AuthPage({
  accounts,
  onLogin,
  onRegister,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<Role>("student");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Enter your full name.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      const exists = accounts.some(
        (account) => account.email.toLowerCase() === normalizedEmail
      );

      if (exists) {
        setError("An account with this email already exists.");
        return;
      }

      const newAccount: Account = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        password,
        role,
      };

      if (!onRegister(newAccount)) {
        setError("Could not save your account. Please try again.");
        return;
      }

      const session = login(
        normalizedEmail,
        password,
        role,
        [...accounts, newAccount]
      );

      if (!session) {
        setMode("login");
        setError("Account created. Please log in.");
        return;
      }

      onLogin(session);
      return;
    }

    const session = login(
      normalizedEmail,
      password,
      role,
      accounts
    );

    if (!session) {
      setError("Incorrect email, password, or role.");
      return;
    }

    onLogin(session);
  }

  return (
    <main
  className="r2-auth"
  onPointerMove={(event) => {
    const bounds = event.currentTarget.getBoundingClientRect();

    event.currentTarget.style.setProperty(
      "--mouse-x",
      `${event.clientX - bounds.left}px`
    );

    event.currentTarget.style.setProperty(
      "--mouse-y",
      `${event.clientY - bounds.top}px`
    );
  }}
  onPointerLeave={(event) => {
    event.currentTarget.style.removeProperty("--mouse-x");
    event.currentTarget.style.removeProperty("--mouse-y");
  }}
>
      <div className="r2-auth-panel">
        <div className="r2-auth-brand">
          <div className="r2-auth-mark" aria-hidden="true">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m12 3 9 5-9 5-9-5 9-5Z" />
              <path d="m3 12 9 5 9-5" />
              <path d="m3 16 9 5 9-5" />
            </svg>
          </div>

          <span>AssignSpace</span>
        </div>

        <div className="r2-auth-heading">
          <h1>
            {mode === "login" ? "Welcome back" : "Create an account"}
          </h1>

          <p>
            {mode === "login"
              ? "Log in to access your workspace."
              : "Choose your role and enter your details."}
          </p>
        </div>

        <div className="r2-auth-tabs" aria-label="Account access">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            aria-pressed={mode === "login"}
            onClick={() => changeMode("login")}
          >
            Log in
          </button>

          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            aria-pressed={mode === "register"}
            onClick={() => changeMode("register")}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="r2-auth-form">
          <fieldset className="r2-role-fieldset">
            <legend>Choose your role</legend>

            <div className="r2-role-options">
              <button
                type="button"
                className={role === "student" ? "selected" : ""}
                aria-pressed={role === "student"}
                onClick={() => {
                  setRole("student");
                  setError("");
                }}
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m2 9 10-5 10 5-10 5L2 9Z" />
                  <path d="M6 11v6c4 3 8 3 12 0v-6" />
                  <path d="M22 9v7" />
                </svg>

                Student
              </button>

              <button
                type="button"
                className={role === "professor" ? "selected" : ""}
                aria-pressed={role === "professor"}
                onClick={() => {
                  setRole("professor");
                  setError("");
                }}
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="7" r="3" />
                  <path d="M2 20v-2a7 7 0 0 1 14 0v2" />
                  <path d="M16 4h6v12h-4" />
                </svg>

                Professor
              </button>
            </div>
          </fieldset>

          {mode === "register" && (
            <label className="r2-auth-label">
              Full name
              <input
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
              />
            </label>
          )}

          <label className="r2-auth-label">
            Email address
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="r2-auth-label">
            Password

            <span className="r2-password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          {mode === "register" && (
            <label className="r2-auth-label">
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </label>
          )}

          {error && (
            <div className="r2-auth-error" role="alert">
              {error}
            </div>
          )}

          <button className="r2-auth-submit" type="submit">
            {mode === "login" ? "Log in" : "Create account"}
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="r2-auth-switch">
          {mode === "login"
            ? "New to AssignSpace?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() =>
              changeMode(mode === "login" ? "register" : "login")
            }
          >
            {mode === "login" ? "Register" : "Log in"}
          </button>
        </p>
      </div>
    </main>
  );
}