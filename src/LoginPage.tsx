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

    if (!role) return;

    const account = users.find(
      (user) =>
        user.role === role &&
        user.email.toLowerCase() === email.trim().toLowerCase(),
    );

    if (!account || demoCredentials[account.email] !== password) {
      setError("Email or password is incorrect.");
      return;
    }

    setError("");
    onLogin(account.id);
  }

  const roleName = role === "admin" ? "Professor" : "Student";
  const roleUsers = role ? users.filter((user) => user.role === role) : [];

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl place-items-center px-5 py-14 sm:px-8">
      <section className="w-full max-w-3xl">
        <p className="text-center text-sm font-semibold uppercase tracking-[0.14em] text-[#52805f]">
          Welcome to AssignSpace
        </p>

        {!role ? (
          <>
            <h1 className="mt-3 text-center text-3xl font-bold tracking-tight sm:text-5xl">
              Choose your role
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-center leading-7 text-[#66736a]">
              Select how you want to use AssignSpace.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className="rounded-3xl border border-[#e0e8de] bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#8caf91] hover:shadow-lg sm:p-9"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-[#e6f1e8] text-lg font-bold text-[#28633e]">
                  S
                </span>
                <h2 className="mt-6 text-2xl font-bold">Student</h2>
                <p className="mt-2 leading-6 text-[#66736a]">
                  View assignments, due dates, and submission progress.
                </p>
                <span className="mt-6 inline-block font-semibold text-[#28633e]">
                  Student login →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole("admin")}
                className="rounded-3xl border border-[#e0e8de] bg-white p-7 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#8caf91] hover:shadow-lg sm:p-9"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-[#e6f1e8] text-lg font-bold text-[#28633e]">
                  P
                </span>
                <h2 className="mt-6 text-2xl font-bold">Professor</h2>
                <p className="mt-2 leading-6 text-[#66736a]">
                  Create assignments and track class progress.
                </p>
                <span className="mt-6 inline-block font-semibold text-[#28633e]">
                  Professor login →
                </span>
              </button>
            </div>
          </>
        ) : (
          <div className="mx-auto mt-8 max-w-md rounded-3xl border border-[#e0e8de] bg-white p-6 shadow-sm sm:p-8">
            <button
              type="button"
              onClick={() => {
                setRole(null);
                setError("");
              }}
              className="text-sm font-semibold text-[#315b3b] hover:underline"
            >
              ← Back to role choice
            </button>

            <h1 className="mt-5 text-2xl font-bold">
              {roleName} login
            </h1>
            <p className="mt-2 text-sm text-[#66736a]">
              Enter one of the demo accounts below.
            </p>

            <form onSubmit={submitLogin} className="mt-6 space-y-4">
              <label className="block text-sm font-semibold">
                Email
                <input
                  required
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#dce4db] px-3 py-2.5 font-normal outline-none focus:border-[#52805f] focus:ring-2 focus:ring-[#52805f]/20"
                />
              </label>

              <label className="block text-sm font-semibold">
                Password
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#dce4db] px-3 py-2.5 font-normal outline-none focus:border-[#52805f] focus:ring-2 focus:ring-[#52805f]/20"
                />
              </label>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#a13f35]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#28633e] px-4 py-3 text-sm font-semibold text-white hover:bg-[#204f32]"
              >
                Log in
              </button>
            </form>

            <section className="mt-6 rounded-2xl bg-[#f5f7f2] p-4">
              <h2 className="text-sm font-bold">Demo login details</h2>
              <ul className="mt-3 space-y-3">
                {roleUsers.map((user) => (
                  <li key={user.id} className="text-sm">
                    <p className="font-medium">{user.name}</p>
                    <p className="mt-1 text-[#66736a]">
                      Email: {user.email}
                    </p>
                    <p className="text-[#66736a]">
                      Password: {demoCredentials[user.email]}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </section>
    </main>
  );
}