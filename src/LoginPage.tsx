import { useEffect, useRef, useState, type FormEvent } from "react";
import { demoCredentials, users } from "./seedData";
import type { Role } from "./types";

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
    dialogRef.current?.close();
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

      {/* Login popup */}
      <dialog
        ref={dialogRef}
        aria-labelledby="login-title"
        onClose={resetLogin}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeLogin();
          }
        }}
        className="m-auto max-h-[90vh] w-[min(92vw,28rem)] overflow-y-auto rounded-3xl border border-[#ddd8f0] bg-white p-0 text-[#211b38] shadow-2xl backdrop:bg-[#211b38]/40 backdrop:backdrop-blur-md"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id="login-title" className="text-2xl font-bold">
              {role === "admin" ? "Professor" : "Student"} login
            </h2>

            <button
              type="button"
              onClick={closeLogin}
              aria-label="Close login"
              className="grid size-9 place-items-center rounded-full bg-[#f5f3ff] text-xl text-[#625b75] hover:bg-[#ede9fe]"
            >
              ×
            </button>
          </div>

          <p className="mt-2 text-sm text-[#625b75]">
            Enter your account details to continue.
          </p>

          <form onSubmit={submitLogin} className="mt-6 space-y-4">
            <label className="block text-sm font-semibold">
              Email
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className="mt-2 w-full rounded-xl border border-[#ddd8f0] px-4 py-3 font-normal outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#c4b5fd]"
              />
            </label>

            <label className="block text-sm font-semibold">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="mt-2 w-full rounded-xl border border-[#ddd8f0] px-4 py-3 font-normal outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#c4b5fd]"
              />
            </label>

            {error && (
              <p role="alert" className="text-sm text-[#b42318]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#4f46e5] px-4 py-3 font-semibold text-white transition hover:bg-[#3730a3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
            >
              Log in
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-[#f5f3ff] p-4">
            <h3 className="text-sm font-bold">Demo accounts</h3>

            {users
              .filter((user) => user.role === role)
              .map((user) => (
                <p
                  key={user.id}
                  className="mt-3 break-words text-sm text-[#625b75]"
                >
                  <strong>{user.name}</strong>
                  <br />
                  {user.email}
                  <br />
                  Password: {demoCredentials[user.email]}
                </p>
              ))}
          </div>
        </div>
      </dialog>
    </main>
  );
}