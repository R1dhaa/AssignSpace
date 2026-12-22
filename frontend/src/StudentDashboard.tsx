import { useState } from "react";
import type { Assignment, User } from "./types";

type StudentDashboardProps = {
  currentUser: User;
  assignments: Assignment[];
  onRequestSubmit: (id: string) => void;
  lastSubmittedId: string | null;
  onUndo: (id: string) => void;
  onDismissToast: () => void;
};

type SortOption = "due" | "recent" | "title";
type StatusFilter = "all" | "pending" | "submitted";

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDueMessage(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "No due date";

  const today = new Date();

  const dueDay = Date.UTC(year, month - 1, day);
  const currentDay = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const days = Math.round((dueDay - currentDay) / 86400000);

  if (days < 0) {
    const count = Math.abs(days);
    return `Overdue by ${count} ${count === 1 ? "day" : "days"}`;
  }

  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";

  return `Due in ${days} days`;
}

export default function StudentDashboard({
  currentUser,
  assignments,
  onRequestSubmit,
  lastSubmittedId,
  onUndo,
  onDismissToast,
}: StudentDashboardProps) {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("due");

  const myAssignments = assignments.filter(
    (assignment) =>
      assignment.assignedTo === "all" ||
      assignment.assignedTo.includes(currentUser.id),
  );

  const submittedCount = myAssignments.filter(
    (assignment) =>
      assignment.submissions[currentUser.id] === "submitted",
  ).length;

  const pendingCount = myAssignments.length - submittedCount;

  const progress = myAssignments.length
    ? Math.round((submittedCount / myAssignments.length) * 100)
    : 0;

  const allComplete =
    myAssignments.length > 0 && pendingCount === 0;

  const visibleAssignments = myAssignments.filter((assignment) => {
    const status =
      assignment.submissions[currentUser.id] ?? "pending";

    const query = searchText.trim().toLowerCase();

    const matchesSearch =
      assignment.title.toLowerCase().includes(query) ||
      assignment.description.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" || statusFilter === status;

    return matchesSearch && matchesStatus;
  });

  const sortedAssignments = [...visibleAssignments];

  if (sortBy === "due") {
    sortedAssignments.sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate),
    );
  } else if (sortBy === "title") {
    sortedAssignments.sort((a, b) =>
      a.title.localeCompare(b.title),
    );
  } else {
    sortedAssignments.reverse();
  }

  return (
    <main className="dashboard-enter mx-auto max-w-7xl px-5 py-10 sm:px-8">
      {/* Welcome */}
      <section className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#5b43b5]">
          Student workspace
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[#211b38] sm:text-4xl">
          Hi, {currentUser.name.split(" ")[0]}
        </h1>

        <p className="mt-2 text-[#625b75]">
          Keep track of your assignments and upcoming deadlines.
        </p>
      </section>

      {/* Summary cards */}
      <section
        aria-label="Assignment summary"
        className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div className="dashboard-card rounded-2xl border border-[#ddd8f0] bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-[#625b75]">
            Total assignments
          </p>

          <p className="mt-2 text-3xl font-bold text-[#211b38]">
            {myAssignments.length}
          </p>

          <p className="mt-2 text-sm text-[#625b75]">
            All your assigned work
          </p>
        </div>

        <div className="dashboard-card rounded-2xl border border-[#ddd8f0] bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-[#625b75]">
            Pending
          </p>

          <p className="mt-2 text-3xl font-bold text-[#92400e]">
            {pendingCount}
          </p>

          <p className="mt-2 text-sm text-[#625b75]">
            {pendingCount === 0
              ? "Nothing pending"
              : "Waiting for submission"}
          </p>
        </div>

        <div className="dashboard-card rounded-2xl border border-[#ddd8f0] bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-[#625b75]">
            Submitted
          </p>

          <p className="mt-2 text-3xl font-bold text-[#211b38]">
            {submittedCount}

            <span className="ml-1 text-lg font-medium text-[#625b75]">
              of {myAssignments.length}
            </span>
          </p>

          <div
            role="progressbar"
            aria-label="Submission progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="mt-4 h-2 overflow-hidden rounded-full bg-[#e5e1f5]"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                allComplete
                  ? "bg-[#16a34a]"
                  : "bg-[#6366f1]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <p
            className={`mt-2 text-sm ${
              allComplete
                ? "font-semibold text-[#166534]"
                : "text-[#625b75]"
            }`}
          >
            {allComplete
              ? "✓ All caught up!"
              : `${progress}% complete`}
          </p>
        </div>
      </section>

      {/* Assignment section */}
      <section>
        <h2 className="text-xl font-bold text-[#211b38]">
          Your assignments
        </h2>

        <p className="mt-1 text-sm text-[#625b75]">
          Browse your work and open the Drive link to submit.
        </p>

        {/* Search, filter and sort */}
        <div className="my-5 grid gap-3 sm:grid-cols-[1fr_180px_180px]">
          <label>
            <span className="sr-only">Search assignments</span>

            <input
              type="search"
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
              placeholder="Search assignments..."
              className="w-full rounded-xl border border-[#ddd8f0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#c4b5fd]"
            />
          </label>

          <label>
            <span className="sr-only">Filter by status</span>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as StatusFilter,
                )
              }
              className="w-full rounded-xl border border-[#ddd8f0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#c4b5fd]"
            >
              <option value="all">All statuses</option>
              <option value="pending">Not submitted</option>
              <option value="submitted">Submitted</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Sort assignments</span>

            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as SortOption)
              }
              className="w-full rounded-xl border border-[#ddd8f0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[#c4b5fd]"
            >
              <option value="due">Due soonest</option>
              <option value="recent">Recently added</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>
        </div>

        {/* Empty state */}
        {sortedAssignments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#ddd8f0] bg-white p-10 text-center">
            <h3 className="font-semibold text-[#211b38]">
              {myAssignments.length === 0
                ? "No assignments yet"
                : "No matching assignments"}
            </h3>

            <p className="mt-2 text-sm text-[#625b75]">
              {myAssignments.length === 0
                ? "New assignments will appear here."
                : "Try another search or filter."}
            </p>

            {myAssignments.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  setStatusFilter("all");
                }}
                className="mt-4 text-sm font-semibold text-[#4f46e5] underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          /* Assignment cards */
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedAssignments.map((assignment) => {
              const isSubmitted =
                assignment.submissions[currentUser.id] ===
                "submitted";

              const dueMessage = getDueMessage(
                assignment.dueDate,
              );

              const overdue =
                !isSubmitted &&
                dueMessage.startsWith("Overdue");

              return (
                <article
                  key={assignment.id}
                  className="dashboard-card flex flex-col rounded-2xl border border-[#ddd8f0] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-[#211b38]">
                      {assignment.title}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isSubmitted
                          ? "bg-[#dcfce7] text-[#166534]"
                          : overdue
                            ? "bg-[#fee4e2] text-[#b42318]"
                            : "bg-[#fef3c7] text-[#92400e]"
                      }`}
                    >
                      {isSubmitted
                        ? "Submitted"
                        : overdue
                          ? "Overdue"
                          : "Pending"}
                    </span>
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-6 text-[#625b75]">
                    {assignment.description}
                  </p>

                  {/* Due date */}
                  <div className="mt-5">
                    <p className="text-sm text-[#625b75]">
                      <span className="font-semibold">Due</span>{" "}
                      {formatDate(assignment.dueDate)}
                    </p>

                    {!isSubmitted && (
                      <p
                        className={`mt-1 text-xs font-semibold ${
                          overdue
                            ? "text-[#b42318]"
                            : "text-[#5b43b5]"
                        }`}
                      >
                        {dueMessage}
                      </p>
                    )}
                  </div>

                  {/* Card actions */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={assignment.driveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#ddd8f0] px-4 py-2.5 text-sm font-semibold text-[#4f46e5] transition hover:bg-[#f5f3ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
                    >
                      Open Drive link
                      <span aria-hidden="true">↗</span>
                    </a>

                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#166534]">
                        ✓ Submitted
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestSubmit(assignment.id)
                        }
                        className="rounded-xl bg-[#4f46e5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3730a3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
                      >
                        Mark as submitted
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Undo notification */}
      {lastSubmittedId && (
        <div
          role="status"
          className="dashboard-toast fixed bottom-5 right-5 z-20 flex max-w-[calc(100vw-2.5rem)] flex-wrap items-center gap-4 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] px-5 py-4 text-[#166534] shadow-lg"
        >
          <span className="text-sm font-semibold">
            ✓ Assignment submitted
          </span>

          <button
            type="button"
            onClick={() => onUndo(lastSubmittedId)}
            className="text-sm font-bold underline underline-offset-4"
          >
            Undo
          </button>

          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dismiss notification"
            className="text-xl leading-none"
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
}