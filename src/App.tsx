import { useEffect, useState } from "react";
import AdminDashboard from "./AdminDashboard";
import { initialAssignments, users } from "./seedData";
import type { Assignment } from "./types";

const STORAGE_KEY = "assignspace.assignments.v1";

function loadAssignments(): Assignment[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Assignment[]) : initialAssignments;
  } catch {
    return initialAssignments;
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
  const [assignments, setAssignments] = useState<Assignment[]>(loadAssignments);
  const [currentUserId, setCurrentUserId] = useState("student-1");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(
    null,
  );
  const [confirmationStep, setConfirmationStep] = useState<1 | 2 | null>(null);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "submitted"
  >("all");

  const currentUser =
    users.find((user) => user.id === currentUserId) ??
    users.find((user) => user.role === "student")!;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
    } catch {
      // The dashboard still works for this session if browser storage is unavailable.
    }
  }, [assignments]);

  const myAssignments = assignments.filter((assignment) => {
    if (assignment.assignedTo === "all") return true;
    return assignment.assignedTo.includes(currentUser.id);
  });

  const visibleAssignments = myAssignments.filter((assignment) => {
    const status = assignment.submissions[currentUser.id] ?? "pending";
    const search = searchText.trim().toLowerCase();
    const matchesSearch =
      assignment.title.toLowerCase().includes(search) ||
      assignment.description.toLowerCase().includes(search);
    const matchesStatus = statusFilter === "all" || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const submittedCount = myAssignments.filter(
    (assignment) => assignment.submissions[currentUser.id] === "submitted",
  ).length;

  const selectedAssignment = assignments.find(
    (assignment) => assignment.id === selectedAssignmentId,
  );

  function confirmSubmission() {
    if (!selectedAssignmentId) return;

    setAssignments((currentAssignments) =>
      currentAssignments.map((assignment) =>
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

    setConfirmationStep(null);
    setSelectedAssignmentId(null);
  }

  return (
    <div className="min-h-screen bg-[#f5f7f2] text-[#1c2921]">
      <header className="border-b border-[#e5eae2] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a
            href="#"
            className="flex items-center gap-3"
            aria-label="AssignSpace home"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-[#e6f1e8] font-bold text-[#28633e]">
              A
            </span>
            <span className="text-lg font-bold tracking-tight">AssignSpace</span>
          </a>

          <label className="flex items-center gap-3 text-sm">
            <span className="hidden text-[#66736a] sm:inline">Demo account</span>
            <select
              value={currentUser.id}
              onChange={(event) => setCurrentUserId(event.target.value)}
              className="max-w-48 rounded-xl border border-[#dce4db] bg-white px-3 py-2 text-sm outline-none focus:border-[#52805f] focus:ring-2 focus:ring-[#52805f]/20"
            >
              <optgroup label="Students">
                {users
                  .filter((user) => user.role === "student")
                  .map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Professors">
                {users
                  .filter((user) => user.role === "admin")
                  .map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
              </optgroup>
            </select>
          </label>
        </div>
      </header>

      {currentUser.role === "student" ? (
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
              <p className="text-sm text-[#66736a]">Your assignments</p>
              <p className="mt-2 text-3xl font-bold">{myAssignments.length}</p>
            </div>

            <div className="rounded-2xl border border-[#e5eae2] bg-white p-5">
              <p className="text-sm text-[#66736a]">Submitted</p>
              <p className="mt-2 text-3xl font-bold">
                {submittedCount}
                <span className="ml-1 text-lg font-medium text-[#8a968d]">
                  of {myAssignments.length}
                </span>
              </p>
              <div
                className="mt-4 h-2 overflow-hidden rounded-full bg-[#e9eee8]"
                role="progressbar"
                aria-label="Assignment submission progress"
                aria-valuemin={0}
                aria-valuemax={myAssignments.length}
                aria-valuenow={submittedCount}
              >
                <div
                  className="h-full rounded-full bg-[#4a8b5a] transition-all"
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
            <div className="mb-4">
              <h2 className="text-xl font-bold">Your assignments</h2>
              <p className="mt-1 text-sm text-[#66736a]">
                Open the Drive link for instructions and submission.
              </p>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
              <label className="text-sm font-medium">
                <span className="sr-only">Search assignments</span>
                <input
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search assignments..."
                  className="w-full rounded-xl border border-[#dce4db] bg-white px-4 py-3 outline-none focus:border-[#52805f] focus:ring-2 focus:ring-[#52805f]/20"
                />
              </label>

              <label className="text-sm font-medium">
                <span className="sr-only">Filter by submission status</span>
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as "all" | "pending" | "submitted",
                    )
                  }
                  className="w-full rounded-xl border border-[#dce4db] bg-white px-4 py-3 outline-none focus:border-[#52805f] focus:ring-2 focus:ring-[#52805f]/20"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Not submitted</option>
                  <option value="submitted">Submitted</option>
                </select>
              </label>
            </div>

            {myAssignments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cbd7ca] bg-white p-10 text-center">
                <h3 className="font-semibold">No assignments yet</h3>
                <p className="mt-2 text-sm text-[#66736a]">
                  New assignments will appear here.
                </p>
              </div>
            ) : visibleAssignments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cbd7ca] bg-white p-10 text-center">
                <h3 className="font-semibold">No matching assignments</h3>
                <p className="mt-2 text-sm text-[#66736a]">
                  Try a different search or status filter.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {visibleAssignments.map((assignment) => {
                  const isSubmitted =
                    assignment.submissions[currentUser.id] === "submitted";
                  const overdue =
                    !isSubmitted && isPastDue(assignment.dueDate);

                  return (
                    <article
                      key={assignment.id}
                      className="rounded-2xl border border-[#e5eae2] bg-white p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="text-lg font-bold">{assignment.title}</h3>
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

                      <p
                        className={`mt-4 text-sm ${
                          overdue ? "font-semibold text-[#a13f35]" : ""
                        }`}
                      >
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
                          className="rounded-xl border border-[#dce4db] px-4 py-2.5 text-sm font-semibold text-[#315b3b] hover:bg-[#f5f7f2]"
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
                          className="rounded-xl bg-[#28633e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#204f32] disabled:cursor-not-allowed disabled:bg-[#9cad9f]"
                        >
                          {isSubmitted ? "Already submitted" : "Mark as submitted"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      ) : (
        <AdminDashboard
          assignments={assignments}
          currentUser={currentUser}
          students={users.filter((user) => user.role === "student")}
          onSave={(savedAssignment) =>
            setAssignments((currentAssignments) => {
              const alreadyExists = currentAssignments.some(
                (assignment) => assignment.id === savedAssignment.id,
              );

              return alreadyExists
                ? currentAssignments.map((assignment) =>
                    assignment.id === savedAssignment.id
                      ? savedAssignment
                      : assignment,
                  )
                : [...currentAssignments, savedAssignment];
            })
          }
          onDelete={(assignmentId) =>
            setAssignments((currentAssignments) =>
              currentAssignments.filter(
                (assignment) => assignment.id !== assignmentId,
              ),
            )
          }
        />
      )}

      {confirmationStep !== null && selectedAssignment && (
        <div
          className="fixed inset-0 z-10 grid place-items-center bg-[#142119]/45 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmationStep(null);
              setSelectedAssignmentId(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            {confirmationStep === 1 ? (
              <>
                <h2 id="confirmation-title" className="text-xl font-bold">
                  Have you submitted it?
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#66736a]">
                  Make sure you’ve uploaded “{selectedAssignment.title}” using
                  the Drive link before continuing.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationStep(null);
                      setSelectedAssignmentId(null);
                    }}
                    className="rounded-xl border border-[#dce4db] px-4 py-2.5 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmationStep(2)}
                    className="rounded-xl bg-[#28633e] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Yes, I have submitted
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 id="confirmation-title" className="text-xl font-bold">
                  Confirm submission
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#66736a]">
                  Confirm that you submitted “{selectedAssignment.title}”.
                  Your status will change to Submitted.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmationStep(1)}
                    className="rounded-xl border border-[#dce4db] px-4 py-2.5 text-sm font-semibold"
                  >
                    Go back
                  </button>
                  <button
                    type="button"
                    onClick={confirmSubmission}
                    className="rounded-xl bg-[#28633e] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Confirm submission
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default App;