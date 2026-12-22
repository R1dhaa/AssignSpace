import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import ProfessorCoursePage from "./round2/ProfessorCoursePage";
import AuthPage from "./round2/AuthPage";
import { loadData, saveData } from "./round2/storage";
import {
  getSession,
  getCurrentAccount,
  logout,
} from "./round2/session";

import type {
  Account,
  Role,
  Session,
} from "./round2/types";
import StudentCoursePage from "./round2/StudentCoursePage";
import "./round2/auth.css";
import "./round2/workspace.css";

type Theme = "light" | "dark";

function App() {
  const navigate = useNavigate();

  const [data, setData] = useState(loadData);

  const [session, setSession] = useState<Session | null>(() =>
    getSession(data.accounts)
  );

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem("assignspace.theme") === "dark"
        ? "dark"
        : "light";
    } catch {
      return "light";
    }
  });

  const currentAccount = getCurrentAccount(
    session,
    data.accounts
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("assignspace.theme", theme);
    } catch {
      console.warn("Theme preference could not be saved.");
    }
  }, [theme]);

  useEffect(() => {
    if (!session) return;

    const timeout = window.setTimeout(() => {
      logout();
      setSession(null);
      navigate("/", { replace: true });
    }, Math.max(0, session.expiresAt - Date.now()));

    return () => window.clearTimeout(timeout);
  }, [session, navigate]);

  function toggleTheme() {
    setTheme((previous) =>
      previous === "light" ? "dark" : "light"
    );
  }

  function handleLogin(newSession: Session) {
    setSession(newSession);

    navigate(
      newSession.role === "student"
        ? "/student"
        : "/professor",
      { replace: true }
    );
  }
  function handleSave(updatedData: typeof data): boolean {
  if (!saveData(updatedData)) {
    return false;
  }

  setData(updatedData);
  return true;
}
  function handleRegister(account: Account): boolean {
    const exists = data.accounts.some(
      (item) =>
        item.email.toLowerCase() === account.email.toLowerCase()
    );

    if (exists) return false;

    const updatedData = {
      ...data,
      accounts: [...data.accounts, account],
    };

    if (!saveData(updatedData)) {
      return false;
    }

    setData(updatedData);

    return true;
  }

  function handleLogout() {
    logout();
    setSession(null);
    navigate("/", { replace: true });
  }

  function getWorkspacePath(role: Role) {
    return role === "student"
      ? "/student"
      : "/professor";
  }

  function renderWorkspace(role: Role) {
    if (!session || !currentAccount) {
      return <Navigate to="/" replace />;
    }

    if (currentAccount.role !== role) {
      return (
        <Navigate
          to={getWorkspacePath(currentAccount.role)}
          replace
        />
      );
    }

    const courses = data.courses.filter((course) =>
      role === "professor"
        ? course.professorId === currentAccount.id
        : course.studentIds.includes(currentAccount.id)
    );

    return (
      <main className="r2-workspace">
        <header className="r2-workspace-header">
          <div className="r2-workspace-brand">
            <div className="r2-workspace-mark" aria-hidden="true">
              <svg
                width="27"
                height="27"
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

          <div className="r2-header-actions">
            <button
              type="button"
              className="r2-secondary-button"
              onClick={toggleTheme}
            >
              {theme === "dark" ? "☀ Light mode" : "☾ Dark mode"}
            </button>

            <button
              type="button"
              className="r2-secondary-button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </header>

        <section className="r2-workspace-content">
          <p className="r2-eyebrow">
            {role === "student" ? "Student workspace" : "Professor workspace"}
          </p>

          <h1>Hi, {currentAccount.name}</h1>

          <p className="r2-workspace-subtitle">
            {role === "student"
              ? "Access your courses and track your assignments."
              : "Manage your courses and assignments."}
          </p>

          <section className="r2-courses-section">
            <div className="r2-section-heading">
              <h2>Your courses</h2>
              <span>{courses.length} courses</span>
            </div>

            {courses.length === 0 ? (
              <div className="r2-empty-state">
                <h3>No courses yet</h3>
                <p>Your enrolled courses will appear here.</p>
              </div>
            ) : (
              <div className="r2-course-grid">
                {courses.map((course) => {
                  const assignmentCount = data.assignments.filter(
                    (assignment) => assignment.courseId === course.id
                  ).length;

                  return (
                    <article
                      key={course.id}
                      className="r2-course-card"
                    >
                      <span className="r2-course-code">
                        {course.code}
                      </span>

                      <h3>{course.title}</h3>

                      <p>{course.semester}</p>

                      <div className="r2-course-meta">
  <span>
    {assignmentCount}{" "}
    {assignmentCount === 1
      ? "assignment"
      : "assignments"}
  </span>

  {role === "professor" && (
    <span>{course.studentIds.length} students</span>
  )}
</div>

{role === "professor" && (
  <Link
    className="r2-course-link"
    to={`/professor/courses/${course.id}`}
  >
    Open course →
  </Link>
)}

{role === "student" && (
  <Link
    className="r2-course-link"
    to={`/student/courses/${course.id}`}
  >
    Open course →
  </Link>
)}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </section>
      </main>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          currentAccount ? (
            <Navigate
              to={getWorkspacePath(currentAccount.role)}
              replace
            />
          ) : (
            <div className="r2-auth-screen">
              <button
                type="button"
                className="r2-auth-theme-button"
                onClick={toggleTheme}
              >
                {theme === "dark" ? "☀ Light mode" : "☾ Dark mode"}
              </button>

              <AuthPage
                accounts={data.accounts}
                onLogin={handleLogin}
                onRegister={handleRegister}
              />
            </div>
          )
        }
      />

      <Route
        path="/student"
        element={renderWorkspace("student")}
      />

      <Route
        path="/professor"
        element={renderWorkspace("professor")}
      />
      <Route
  path="/professor/courses/:courseId"
  element={
    currentAccount?.role === "professor" ? (
      <ProfessorCoursePage
        data={data}
        account={currentAccount}
        onSave={handleSave}
      />
    ) : (
      <Navigate to="/" replace />
    )
  }
/>
      <Route
  path="/student/courses/:courseId"
  element={
    currentAccount?.role === "student" ? (
      <StudentCoursePage
        data={data}
        account={currentAccount}
        onSave={handleSave}
      />
    ) : (
      <Navigate to="/" replace />
    )
  }
/>
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;