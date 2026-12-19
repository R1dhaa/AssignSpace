import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router";

import AdminDashboard from "./AdminDashboard";
import StudentDashboard from "./StudentDashboard";
import LoginPage from "./LoginPage";
import LoggingInPage from "./LoggingInPage";
import ThemeToggle from "./ThemeToggle";

import { initialAssignments, users } from "./seedData";
import type { Assignment } from "./types";

const STORAGE_KEY = "assignspace.assignments.v1";
const SESSION_KEY = "assignspace.userId";

function loadAssignments(): Assignment[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return saved
      ? (JSON.parse(saved) as Assignment[])
      : initialAssignments;
  } catch {
    return initialAssignments;
  }
}

function loadSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [assignments, setAssignments] =
    useState<Assignment[]>(loadAssignments);

  const [currentUserId, setCurrentUserId] =
    useState<string | null>(loadSession);

  const [selectedAssignmentId, setSelectedAssignmentId] =
    useState<string | null>(null);

  const [confirmationStep, setConfirmationStep] =
    useState<1 | 2 | null>(null);

  const [lastSubmittedId, setLastSubmittedId] =
    useState<string | null>(null);

  const currentUser = users.find(
    (user) => user.id === currentUserId,
  );

  const selectedAssignment = assignments.find(
    (assignment) => assignment.id === selectedAssignmentId,
  );

  // Save assignment changes.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(assignments),
      );
    } catch {
      // Storage may be unavailable.
    }
  }, [assignments]);

  // Dismiss the submission notification after eight seconds.
  useEffect(() => {
    if (!lastSubmittedId) return;

    const timer = window.setTimeout(() => {
      setLastSubmittedId(null);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [lastSubmittedId]);

  useEffect(() => {
  if (location.pathname !== "/") return;

  setCurrentUserId(null);
  setSelectedAssignmentId(null);
  setConfirmationStep(null);
  setLastSubmittedId(null);

  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage may be unavailable.
  }
}, [location.pathname, location.key]);

  function handleLogin(userId: string) {
    const user = users.find(
      (account) => account.id === userId,
    );

    if (!user) return;

    setCurrentUserId(user.id);
    setLastSubmittedId(null);

    try {
      localStorage.setItem(SESSION_KEY, user.id);
    } catch {
      // The session still works until refresh.
    }

    navigate("/logging-in");
  }

  function logout() {
    setCurrentUserId(null);
    setSelectedAssignmentId(null);
    setConfirmationStep(null);
    setLastSubmittedId(null);

    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Storage may be unavailable.
    }

    navigate("/", { replace: true });
  }

  function closeConfirmation() {
    setConfirmationStep(null);
    setSelectedAssignmentId(null);
  }

  function confirmSubmission() {
    if (
      !selectedAssignmentId ||
      !currentUser ||
      currentUser.role !== "student"
    ) {
      return;
    }

    const studentId = currentUser.id;
    const assignmentId = selectedAssignmentId;

    setAssignments((previous) =>
      previous.map((assignment) =>
        assignment.id === assignmentId &&
        (assignment.assignedTo === "all" ||
          assignment.assignedTo.includes(studentId))
          ? {
              ...assignment,
              submissions: {
                ...assignment.submissions,
                [studentId]: "submitted",
              },
            }
          : assignment,
      ),
    );

    setLastSubmittedId(assignmentId);
    closeConfirmation();
  }

  function undoSubmission(assignmentId: string) {
    if (!currentUser || currentUser.role !== "student") {
      return;
    }

    const studentId = currentUser.id;

    setAssignments((previous) =>
      previous.map((assignment) =>
        assignment.id === assignmentId &&
        (assignment.assignedTo === "all" ||
          assignment.assignedTo.includes(studentId))
          ? {
              ...assignment,
              submissions: {
                ...assignment.submissions,
                [studentId]: "pending",
              },
            }
          : assignment,
      ),
    );

    setLastSubmittedId(null);
  }

  const studentDashboard =
    currentUser?.role === "student" ? (
      <StudentDashboard
        key={currentUser.id}
        currentUser={currentUser}
        assignments={assignments}
        lastSubmittedId={lastSubmittedId}
        onRequestSubmit={(assignmentId) => {
          setSelectedAssignmentId(assignmentId);
          setConfirmationStep(1);
        }}
        onUndo={undoSubmission}
        onDismissToast={() => setLastSubmittedId(null)}
      />
    ) : null;

  const professorDashboard =
    currentUser?.role === "admin" ? (
      <AdminDashboard
        key={currentUser.id}
        assignments={assignments}
        currentUser={currentUser}
        students={users.filter(
          (user) => user.role === "student",
        )}
        onSave={(savedAssignment) =>
          setAssignments((previous) => {
            const exists = previous.some(
              (assignment) =>
                assignment.id === savedAssignment.id,
            );

            return exists
              ? previous.map((assignment) =>
                  assignment.id === savedAssignment.id
                    ? savedAssignment
                    : assignment,
                )
              : [...previous, savedAssignment];
          })
        }
        onDelete={(assignmentId) =>
          setAssignments((previous) =>
            previous.filter(
              (assignment) =>
                assignment.id !== assignmentId,
            ),
          )
        }
      />
    ) : null;

  const showHeader =
    currentUser !== undefined &&
    location.pathname !== "/" &&
    location.pathname !== "/logging-in";

  return (
    <div className="min-h-screen bg-[#f5f3ff] text-[#211b38]">
      {showHeader && (
        <header className="border-b border-[#ddd8f0] bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-3"
              aria-label="Go to AssignSpace home"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-[#4f46e5] text-white shadow-md shadow-[#4f46e5]/20">
  <svg
    viewBox="0 0 24 24"
    className="size-6"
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

              <span className="text-lg font-bold text-[#211b38]">
                AssignSpace
              </span>
            </button>

            <div className="flex items-center gap-3">
              <ThemeToggle />

              <button
                type="button"
                onClick={logout}
                className="rounded-xl border border-[#ddd8f0] px-4 py-2 text-sm font-semibold"
              >
                Log out
              </button>
            </div>
          </div>
        </header>
      )}

      <Routes>
        <Route
          path="/"
          element={<LoginPage onLogin={handleLogin} />}
        />

        <Route
          path="/logging-in"
          element={
            currentUser ? (
              <LoggingInPage
                destination={
                  currentUser.role === "admin"
                    ? "/professor"
                    : "/student"
                }
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/student"
          element={
            studentDashboard ?? <Navigate to="/" replace />
          }
        />

        <Route
          path="/professor"
          element={
            professorDashboard ?? <Navigate to="/" replace />
          }
        />

        <Route
          path="*"
          element={
            <main className="mx-auto max-w-xl px-5 py-20 text-center">
              <h1 className="text-3xl font-bold">
                Page not found
              </h1>

              <p className="mt-3 text-[#625b75]">
                This page does not exist.
              </p>

              <button
                type="button"
                onClick={logout}
                className="mt-6 rounded-xl bg-[#4f46e5] px-5 py-3 font-semibold text-white"
              >
                Back to home
              </button>
            </main>
          }
        />
      </Routes>

      {confirmationStep !== null &&
        selectedAssignment &&
        currentUser?.role === "student" && (
          <div
            className="fixed inset-0 z-30 grid place-items-center bg-[#211b38]/45 p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeConfirmation();
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirmation-title"
              className="submission-dialog w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h2
                id="confirmation-title"
                className="text-xl font-bold"
              >
                {confirmationStep === 1
                  ? "Have you submitted it?"
                  : "Confirm submission"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#625b75]">
                {confirmationStep === 1
                  ? `Make sure you uploaded "${selectedAssignment.title}" using the Drive link.`
                  : `Confirm that you submitted "${selectedAssignment.title}". Your status will change to Submitted.`}
              </p>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={
                    confirmationStep === 1
                      ? closeConfirmation
                      : () => setConfirmationStep(1)
                  }
                  className="rounded-xl border border-[#ddd8f0] px-4 py-2.5 text-sm font-semibold"
                >
                  {confirmationStep === 1
                    ? "Cancel"
                    : "Go back"}
                </button>

                <button
                  type="button"
                  onClick={
                    confirmationStep === 1
                      ? () => setConfirmationStep(2)
                      : confirmSubmission
                  }
                  className="rounded-xl bg-[#4f46e5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
                >
                  {confirmationStep === 1
                    ? "Yes, I have submitted"
                    : "Confirm submission"}
                </button>
              </div>
            </section>
          </div>
        )}
    </div>
  );
}

export default App;