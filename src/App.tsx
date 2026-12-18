import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router";
import AdminDashboard from "./AdminDashboard";
import LoginPage from "./LoginPage";
import { initialAssignments, users } from "./seedData";
import type { Assignment } from "./types";

const STORAGE_KEY = "assignspace.assignments.v1";
const SESSION_KEY = "assignspace.userId";

function loadAssignments(): Assignment[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Assignment[]) : initialAssignments;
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

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isPastDue(date: string) {
  const dueDate = new Date(`${date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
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
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "submitted"
  >("all");

  const currentUser = users.find(
    (user) => user.id === currentUserId,
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(assignments),
      );
    } catch {
      // Storage may be unavailable in some browsers.
    }
  }, [assignments]);

  function handleLogin(userId: string) {
    const user = users.find((account) => account.id === userId);
    if (!user) return;

    setCurrentUserId(user.id);

    try {
      localStorage.setItem(SESSION_KEY, user.id);
    } catch {
      // The session still works until the page is refreshed.
    }

    setSearchText("");
    setStatusFilter("all");

    navigate(user.role === "admin" ? "/professor" : "/student", {
      replace: true,
    });
  }

  function logout() {
    setCurrentUserId(null);
    setSelectedAssignmentId(null);
    setConfirmationStep(null);
    setSearchText("");
    setStatusFilter("all");

    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Storage may be unavailable.
    }

    navigate("/", { replace: true });
  }

  const myAssignments = assignments.filter((assignment) => {
    if (currentUser?.role !== "student") return false;
    if (assignment.assignedTo === "all") return true;
    return assignment.assignedTo.includes(currentUser.id);
  });

  const visibleAssignments = myAssignments.filter((assignment) => {
    const status =
      assignment.submissions[currentUser?.id ?? ""] ?? "pending";
    const search = searchText.trim().toLowerCase();

    const matchesSearch =
      assignment.title.toLowerCase().includes(search) ||
      assignment.description.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" || statusFilter === status;

    return matchesSearch && matchesStatus;
  });

  const submittedCount = myAssignments.filter(
    (assignment) =>
      assignment.submissions[currentUser?.id ?? ""] === "submitted",
  ).length;

  const selectedAssignment = assignments.find(
    (assignment) => assignment.id === selectedAssignmentId,
  );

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

    setAssignments((previous) =>
      previous.map((assignment) =>
        assignment.id === selectedAssignmentId
          ? {
              ...assignment,
              submissions: {
                ...assignment.submissions,
                [currentUser.id]: "submitted",
              },
            }
          : assignment,
      ),
    );

    closeConfirmation();
  }

  const studentDashboard =
    currentUser?.role === "student" ? (
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#52805f]">
            Student workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Hi, {currentUser.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-[#66736a]">
            Keep track of your assignments and what’s coming up.
          </p>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e5eae2] bg-white p-5">
            <p className="text-sm text-[#66736a]">
              Your assignments
            </p>
            <p className="mt-2 text-3xl font-bold">
              {myAssignments.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5eae2] bg-white p-5">
            <p className="text-sm text-[#66736a]">Submitted</p>
            <p className="mt-2 text-3xl font-bold">
              {submittedCount} of {myAssignments.length}
            </p>

            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-[#e9eee8]"
              role="progressbar"
              aria-label="Submission progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                myAssignments.length
                  ? Math.round(
                      (submittedCount / myAssignments.length) * 100,
                    )
                  : 0
              }
            >
              <div
                className="h-full rounded-full bg-[#4a8b5a]"
                style={{
                  width: myAssignments.length
                    ? `${(submittedCount / myAssignments.length) * 100}%`
                    : "0%",
                }}
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold">Your assignments</h2>
          <p className="mt-1 text-sm text-[#66736a]">
            Open the Drive link for instructions and submission.
          </p>

          <div className="my-4 grid gap-3 sm:grid-cols-[1fr_200px]">
            <label>
              <span className="sr-only">Search assignments</span>
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search assignments..."
                className="w-full rounded-xl border border-[#dce4db] bg-white px-4 py-3"
              />
            </label>

            <label>
              <span className="sr-only">Filter by status</span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as
                      | "all"
                      | "pending"
                      | "submitted",
                  )
                }
                className="w-full rounded-xl border border-[#dce4db] bg-white px-4 py-3"
              >
                <option value="all">All statuses</option>
                <option value="pending">Not submitted</option>
                <option value="submitted">Submitted</option>
              </select>
            </label>
          </div>

          {visibleAssignments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd7ca] bg-white p-10 text-center">
              <h3 className="font-semibold">
                {myAssignments.length === 0
                  ? "No assignments yet"
                  : "No matching assignments"}
              </h3>
              <p className="mt-2 text-sm text-[#66736a]">
                {myAssignments.length === 0
                  ? "New assignments will appear here."
                  : "Try another search or filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {visibleAssignments.map((assignment) => {
                const isSubmitted =
                  assignment.submissions[currentUser.id] ===
                  "submitted";

                const overdue =
                  !isSubmitted && isPastDue(assignment.dueDate);

                return (
                  <article
                    key={assignment.id}
                    className="rounded-2xl border border-[#e5eae2] bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="text-lg font-bold">
                        {assignment.title}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isSubmitted
                            ? "bg-[#e6f3e8] text-[#28633e]"
                            : overdue
                              ? "bg-[#fde8e6] text-[#a13f35]"
                              : "bg-[#fff1d9] text-[#875a13]"
                        }`}
                      >
                        {isSubmitted
                          ? "Submitted"
                          : overdue
                            ? "Overdue"
                            : "Not submitted"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[#66736a]">
                      {assignment.description}
                    </p>

                    <p className="mt-4 text-sm">
                      <span className="font-semibold">
                        {overdue ? "Overdue:" : "Due:"}
                      </span>{" "}
                      {formatDate(assignment.dueDate)}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={assignment.driveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-[#dce4db] px-4 py-2.5 text-sm font-semibold text-[#315b3b]"
                      >
                        Open Drive link
                      </a>

                      <button
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => {
                          setSelectedAssignmentId(assignment.id);
                          setConfirmationStep(1);
                        }}
                        className="rounded-xl bg-[#28633e] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#9cad9f]"
                      >
                        {isSubmitted
                          ? "Already submitted"
                          : "Mark as submitted"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    ) : null;

  const professorDashboard =
    currentUser?.role === "admin" ? (
      <AdminDashboard
        assignments={assignments}
        currentUser={currentUser}
        students={users.filter((user) => user.role === "student")}
        onSave={(savedAssignment) =>
          setAssignments((previous) => {
            const exists = previous.some(
              (assignment) => assignment.id === savedAssignment.id,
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
              (assignment) => assignment.id !== assignmentId,
            ),
          )
        }
      />
    ) : null;

  return (
    <div className="min-h-screen bg-[#f5f7f2] text-[#1c2921]">
      <header className="border-b border-[#e5eae2] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3"
            aria-label="Go to AssignSpace home"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-[#e6f1e8] font-bold text-[#28633e]">
              A
            </span>
            <span className="text-lg font-bold">
              AssignSpace
            </span>
          </button>

          {currentUser && location.pathname !== "/" && (
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-[#dce4db] px-4 py-2 text-sm font-semibold"
            >
              Log out
            </button>
          )}
        </div>
      </header>

      <Routes>
        <Route
          path="/"
          element={<LoginPage onLogin={handleLogin} />}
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
              <h1 className="text-3xl font-bold">Page not found</h1>
              <p className="mt-3 text-[#66736a]">
                This page does not exist.
              </p>
              <button
                type="button"
                onClick={logout}
                className="mt-6 rounded-xl bg-[#28633e] px-5 py-3 font-semibold text-white"
              >
                Back to home
              </button>
            </main>
          }
        />
      </Routes>

      {confirmationStep !== null && selectedAssignment && (
        <div className="fixed inset-0 z-10 grid place-items-center bg-[#142119]/45 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="confirmation-title" className="text-xl font-bold">
              {confirmationStep === 1
                ? "Have you submitted it?"
                : "Confirm submission"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#66736a]">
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
                className="rounded-xl border border-[#dce4db] px-4 py-2.5 text-sm font-semibold"
              >
                {confirmationStep === 1 ? "Cancel" : "Go back"}
              </button>

              <button
                type="button"
                onClick={
                  confirmationStep === 1
                    ? () => setConfirmationStep(2)
                    : confirmSubmission
                }
                className="rounded-xl bg-[#28633e] px-4 py-2.5 text-sm font-semibold text-white"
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