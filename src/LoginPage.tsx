import { useEffect, useRef, useState, type FormEvent } from "react";
import { demoCredentials, users } from "./seedData";
import type { Role } from "./types";
import ThemeToggle from "./ThemeToggle";

type LoginPageProps = {
  onLogin: (userId: string) => void;
};

function RoleIcon({ role }: { role: Role }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-16 sm:size-20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {role === "student" ? (
        <>
          <path d="m2 9 10-5 10 5-10 5L2 9Z" />
          <path d="M6 11v6c4 3 8 3 12 0v-6M22 9v7" />
        </>
      ) : (
        <>
          <rect x="9" y="3" width="13" height="12" rx="2" />
          <path d="M13 7h5M13 10h3M16 15v5M12 20h8" />
          <circle cx="5" cy="9" r="2.5" />
          <path d="M1 21v-3a4 4 0 0 1 8 0v3M9 16l3-3" />
        </>
      )}
    </svg>
  );
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (role && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [role]);

  function resetLogin() {
    setRole(null);
    setEmail("");
    setPassword("");
    setError("");
  }

  function closeLogin() {
  const dialog = dialogRef.current;

  if (!dialog || !dialog.open) return;
  if (dialog.classList.contains("is-closing")) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    dialog.close();
    return;
  }

  dialog.classList.add("is-closing");

  window.setTimeout(() => {
    dialog.close();
    dialog.classList.remove("is-closing");
  }, 200);
}

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const account = users.find(
      (user) =>
        user.role === role &&
        user.email.toLowerCase() === email.trim().toLowerCase(),
    );

    if (!account || demoCredentials[account.email] !== password) {
      setError("Incorrect email or password.");
      return;
    }

    closeLogin();
    onLogin(account.id);
  }

  return (
    <main
      className="school-home flex min-h-screen flex-col px-5 py-6"
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();

        event.currentTarget.style.setProperty(
          "--pointer-x",
          `${event.clientX - bounds.left}px`,
        );

        event.currentTarget.style.setProperty(
          "--pointer-y",
          `${event.clientY - bounds.top}px`,
        );
      }}
    >
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <section className="school-home-content school-home-intro mx-auto my-auto w-full max-w-3xl px-5 py-12 text-center sm:px-12">
        {/* Brand */}
        <div className="flex items-center justify-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-[#4f46e5] text-white shadow-lg shadow-[#4f46e5]/20">
            <svg
              viewBox="0 0 24 24"
              className="size-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m3 8 9-5 9 5-9 5-9-5Z" />
              <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
            </svg>
          </span>

          <h1 className="text-4xl font-bold tracking-tight text-[#211b38] sm:text-6xl">
            AssignSpace
          </h1>
        </div>

        <p className="mt-4 text-lg text-[#625b75] sm:text-xl">
          Assignments, simplified.
        </p>

        {/* Role selection */}
        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.18em] text-[#625b75]">
          Continue as
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-7">
          {(["student", "admin"] as Role[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              className="group flex flex-col items-center rounded-3xl border border-[#ddd8f0] bg-white/95 px-6 py-8 text-center shadow-lg shadow-[#4f46e5]/5 transition duration-300 hover:-translate-y-1 hover:border-[#8b5cf6] hover:shadow-xl hover:shadow-[#4f46e5]/15 focus-visible:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4f46e5]"
            >
              <span className="grid place-items-center rounded-2xl bg-[#ede9fe] p-4 text-[#4f46e5]">
                <span className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110">
                  <RoleIcon role={item} />
                </span>
              </span>

              <span className="mt-5 text-2xl font-bold text-[#211b38]">
                {item === "student" ? "Student" : "Professor"}
              </span>

              <span className="mt-2 max-w-xs text-sm leading-6 text-[#625b75]">
                {item === "student"
                  ? "View assignments, submit work, and track progress."
                  : "Create assignments, review submissions, and manage classes."}
              </span>

              <span className="mt-4 font-semibold text-[#4f46e5]">
                Log in →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="school-home-content mt-8 text-center text-sm text-[#625b75]">
        © {new Date().getFullYear()} AssignSpace
      </footer>

      <dialog
  ref={dialogRef}
  aria-labelledby="login-title"
  onClose={resetLogin}
  onClick={(event) => {
    if (event.target === event.currentTarget) {
      closeLogin();
    }
  }}
  className="login-dialog fixed inset-0 m-auto max-h-[90vh] w-[min(92vw,28rem)] overflow-y-auto rounded-[28px] border border-[#ddd8f0] bg-white p-0 text-[#211b38] shadow-2xl"
>
  <div className="p-6 sm:p-8">
    {/* Close button */}
    <div className="flex justify-end">
      <button
        type="button"
        onClick={closeLogin}
        aria-label="Close login"
        className="grid size-9 place-items-center rounded-full bg-[#f5f3ff] text-[#625b75] transition hover:bg-[#ede9fe] hover:text-[#4f46e5]"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>

    {/* Login heading */}
    <div className="text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#ede9fe] text-[#4f46e5]">
        <svg
          viewBox="0 0 24 24"
          className="size-9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {role === "student" ? (
            <>
              <path d="m2 9 10-5 10 5-10 5L2 9Z" />
              <path d="M6 11v6c4 3 8 3 12 0v-6M22 9v7" />
            </>
          ) : (
            <>
              <rect x="9" y="3" width="13" height="12" rx="2" />
              <path d="M13 7h5M13 10h3M16 15v5M12 20h8" />
              <circle cx="5" cy="9" r="2.5" />
              <path d="M1 21v-3a4 4 0 0 1 8 0v3M9 16l3-3" />
            </>
          )}
        </svg>
      </div>

      <h2
        id="login-title"
        className="mt-4 text-2xl font-bold tracking-tight"
      >
        {role === "admin" ? "Professor" : "Student"} login
      </h2>

      <p className="mt-2 text-sm leading-6 text-[#625b75]">
        Sign in to your AssignSpace dashboard.
      </p>
    </div>

    {/* Login form */}
    <form onSubmit={submitLogin} className="mt-7 space-y-5">
      <label className="block">
        <span className="text-sm font-semibold">Email address</span>
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
          }}
          placeholder="you@example.com"
          className="mt-2 w-full rounded-xl border border-[#ddd8f0] bg-[#faf9ff] px-4 py-3 text-sm text-[#211b38] outline-none transition placeholder:text-[#88819c] focus:border-[#4f46e5] focus:ring-3 focus:ring-[#c4b5fd]/40"
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Password</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError("");
          }}
          placeholder="Enter your password"
          className="mt-2 w-full rounded-xl border border-[#ddd8f0] bg-[#faf9ff] px-4 py-3 text-sm text-[#211b38] outline-none transition placeholder:text-[#88819c] focus:border-[#4f46e5] focus:ring-3 focus:ring-[#c4b5fd]/40"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-[#fee4e2] px-4 py-3 text-sm text-[#b42318]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full rounded-xl bg-[#4f46e5] px-4 py-3.5 font-semibold text-white shadow-md shadow-[#4f46e5]/20 transition hover:bg-[#3730a3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
      >
        Sign in to dashboard →
      </button>
    </form>

    {/* Collapsible demo accounts */}
    <details className="mt-6 rounded-xl border border-[#ddd8f0] bg-[#f5f3ff] p-4">
      <summary className="cursor-pointer text-sm font-semibold text-[#4f46e5]">
        View demo accounts
      </summary>

      <div className="mt-3 space-y-3">
        {users
          .filter((user) => user.role === role)
          .map((user) => (
            <div
              key={user.id}
              className="rounded-lg bg-white p-3 text-sm"
            >
              <p className="font-semibold">{user.name}</p>
              <p className="mt-1 break-words text-[#625b75]">
                {user.email}
              </p>
              <p className="text-[#625b75]">
                Password: {demoCredentials[user.email]}
              </p>
            </div>
          ))}
      </div>
    </details>
  </div>
</dialog>
    </main>
  );
}