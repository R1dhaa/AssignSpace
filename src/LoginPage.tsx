import { useState, type FormEvent } from "react";
import { demoCredentials, users } from "./seedData";
import type { Role } from "./types";

type LoginPageProps = {
  onLogin: (userId: string) => void;
};

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [role, setRole] = useState<Role | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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

    onLogin(account.id);
  }

  return (
    <main
      className={`grid min-h-[calc(100vh-73px)] place-items-center px-5 py-14 ${
        role === null ? "school-home" : "bg-[#f5f3ff]"
      }`}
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
      <section className="school-home-content w-full max-w-3xl">
        {role === null ? (
          <>
            <p className="text-center text-sm font-semibold uppercase tracking-widest text-[#5b43b5]">
              Welcome to AssignSpace
            </p>

            <h1 className="mt-3 text-center text-4xl font-bold text-[#211b38] sm:text-5xl">
              Choose your role
            </h1>

            <p className="mt-4 text-center text-[#625b75]">
              Select your role to continue to your dashboard.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className="rounded-3xl border border-[#ddd8f0] bg-white/95 p-7 text-left shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#ede9fe] text-xl font-bold text-[#4f46e5]">
                  S
                </span>

                <h2 className="mt-5 text-2xl font-bold">
                  Student
                </h2>

                <p className="mt-2 text-[#625b75]">
                  View assignments and track submissions.
                </p>

                <span className="mt-5 inline-block font-semibold text-[#4f46e5]">
                  Student login →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole("admin")}
                className="rounded-3xl border border-[#ddd8f0] bg-white/95 p-7 text-left shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#ede9fe] text-xl font-bold text-[#4f46e5]">
                  P
                </span>

                <h2 className="mt-5 text-2xl font-bold">
                  Professor
                </h2>

                <p className="mt-2 text-[#625b75]">
                  Manage assignments and track class progress.
                </p>

                <span className="mt-5 inline-block font-semibold text-[#4f46e5]">
                  Professor login →
                </span>
              </button>
            </div>
          </>
        ) : (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setRole(null);
                setEmail("");
                setPassword("");
                setError("");
              }}
              className="text-sm font-semibold text-[#4f46e5]"
            >
              ← Back
            </button>

            <h1 className="mt-5 text-2xl font-bold">
              {role === "admin" ? "Professor" : "Student"} login
            </h1>

            <form onSubmit={submitLogin} className="mt-6 space-y-4">
              <label className="block text-sm font-semibold">
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#ddd8f0] px-4 py-3"
                />
              </label>

              <label className="block text-sm font-semibold">
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#ddd8f0] px-4 py-3"
                />
              </label>

              {error && (
                <p role="alert" className="text-sm text-[#b42318]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#4f46e5] px-4 py-3 font-semibold text-white hover:bg-[#3730a3]"
              >
                Log in
              </button>
            </form>

            <div className="mt-6 rounded-xl bg-[#f5f3ff] p-4">
              <h2 className="text-sm font-bold">
                Demo accounts
              </h2>

              {users
                .filter((user) => user.role === role)
                .map((user) => (
                  <p key={user.id} className="mt-3 text-sm">
                    {user.email}
                    <br />
                    Password: {demoCredentials[user.email]}
                  </p>
                ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}