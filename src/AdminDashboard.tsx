import { useState, type FormEvent } from "react";
import type { Assignment, SubmissionStatus, User } from "./types";

type Props = {
  assignments: Assignment[];
  currentUser: User;
  students: User[];
  onSave: (assignment: Assignment) => void;
  onDelete: (assignmentId: string) => void;
};

export default function AdminDashboard({
  assignments,
  currentUser,
  students,
  onSave,
  onDelete,
}: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [assignedTo, setAssignedTo] =
    useState<Assignment["assignedTo"]>("all");
  const [error, setError] = useState("");

  const myAssignments = assignments.filter(
    (assignment) => assignment.createdBy === currentUser.id,
  );

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setDueDate("");
    setDriveUrl("");
    setAssignedTo("all");
    setError("");
  }

  function openNewAssignment() {
    resetForm();
    setFormOpen(true);
  }

  function openEditAssignment(assignment: Assignment) {
    setEditingId(assignment.id);
    setTitle(assignment.title);
    setDescription(assignment.description);
    setDueDate(assignment.dueDate);
    setDriveUrl(assignment.driveUrl);
    setAssignedTo(
      assignment.assignedTo === "all"
        ? "all"
        : [...assignment.assignedTo],
    );
    setError("");
    setFormOpen(true);
  }

  function toggleStudent(studentId: string) {
    const selectedIds = Array.isArray(assignedTo) ? assignedTo : [];

    setAssignedTo(
      selectedIds.includes(studentId)
        ? selectedIds.filter((id) => id !== studentId)
        : [...selectedIds, studentId],
    );
  }

  function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (Array.isArray(assignedTo) && assignedTo.length === 0) {
      setError("Choose at least one student, or assign it to everyone.");
      return;
    }

    const previousAssignment = assignments.find(
      (assignment) => assignment.id === editingId,
    );

    const targetStudentIds =
      assignedTo === "all"
        ? students.map((student) => student.id)
        : assignedTo;

    const submissions = Object.fromEntries(
      targetStudentIds.map((studentId) => [
        studentId,
        previousAssignment?.submissions[studentId] ?? "pending",
      ]),
    ) as Record<string, SubmissionStatus>;

    onSave({
      id: editingId ?? `assignment-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      dueDate,
      driveUrl: driveUrl.trim(),
      createdBy: currentUser.id,
      assignedTo,
      submissions,
    });

    setFormOpen(false);
    resetForm();
  }

  function deleteAssignment(assignment: Assignment) {
    const confirmed = window.confirm(
      `Delete "${assignment.title}"? This cannot be undone.`,
    );

    if (confirmed) {
      onDelete(assignment.id);
    }
  }

  return (
    <main className="dashboard-enter mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <section>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#5b43b5]">
            Professor workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your assignments
          </h1>
          <p className="mt-2 text-[#625b75]">
            Create work for your students and follow class progress.
          </p>
        </section>

        <button
          type="button"
          onClick={openNewAssignment}
          className="rounded-xl bg-[#4f46e5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3730a3]"
        >
          + New assignment
        </button>
      </div>

      {myAssignments.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#d4cbea] bg-white p-10 text-center">
          <h2 className="text-lg font-bold">No assignments yet</h2>
          <p className="mt-2 text-sm text-[#625b75]">
            Create your first assignment to see class progress here.
          </p>
          <button
            type="button"
            onClick={openNewAssignment}
            className="mt-5 rounded-xl bg-[#4f46e5] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Create assignment
          </button>
        </section>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {myAssignments.map((assignment) => {
            const targetStudentIds =
              assignment.assignedTo === "all"
                ? students.map((student) => student.id)
                : assignment.assignedTo;

            const assignedStudents = students.filter((student) =>
              targetStudentIds.includes(student.id),
            );

            const submittedCount = assignedStudents.filter(
              (student) =>
                assignment.submissions[student.id] === "submitted",
            ).length;

            const progress = assignedStudents.length
              ? (submittedCount / assignedStudents.length) * 100
              : 0;

            return (
              <article
                key={assignment.id}
                className="rounded-2xl border border-[#ddd8f0] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{assignment.title}</h2>
                    <p className="mt-1 text-sm text-[#625b75]">
                      Due{" "}
                      {new Date(`${assignment.dueDate}T00:00:00`).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditAssignment(assignment)}
                      className="rounded-lg border border-[#ddd8f0] px-3 py-2 text-sm font-semibold hover:bg-[#f5f3ff]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAssignment(assignment)}
                      className="rounded-lg border border-[#f0d4d1] px-3 py-2 text-sm font-semibold text-[#b42318] hover:bg-[#fff5f3]"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-[#625b75]">
                  {assignment.description}
                </p>

                <a
                  href={assignment.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-[#4338ca] underline underline-offset-4"
                >
                  Open Drive link
                </a>

                <section className="mt-5 rounded-xl bg-[#f5f3ff] p-4">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-semibold">Class progress</span>
                    <span>
                      {submittedCount} of {assignedStudents.length} submitted
                    </span>
                  </div>
                  <div
                    className="mt-3 h-2 overflow-hidden rounded-full bg-[#e5e1f5]"
                    role="progressbar"
                    aria-label={`${assignment.title} class completion`}
                    aria-valuemin={0}
                    aria-valuemax={assignedStudents.length}
                    aria-valuenow={submittedCount}
                  >
                    <div
                      className="h-full rounded-full bg-[#6366f1]"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </section>

                <section className="mt-5">
                  <h3 className="mb-3 text-sm font-semibold">
                    Student submissions
                  </h3>
                  {assignedStudents.length === 0 ? (
                    <p className="text-sm text-[#625b75]">
                      No students are assigned yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#ede9fe]">
                      {assignedStudents.map((student) => {
                        const isSubmitted =
                          assignment.submissions[student.id] === "submitted";

                        return (
                          <li
                            key={student.id}
                            className="flex items-center justify-between gap-3 py-3 text-sm"
                          >
                            <span>{student.name}</span>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                isSubmitted
                                  ? "bg-[#dcfce7] text-[#166534]"
                                  : "bg-[#fef3c7] text-[#92400e]"
                              }`}
                            >
                              {isSubmitted ? "Submitted" : "Not submitted"}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-10 grid place-items-center overflow-y-auto bg-[#211b38]/45 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="assignment-form-title"
            className="my-6 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <h2 id="assignment-form-title" className="text-xl font-bold">
              {editingId ? "Edit assignment" : "Create assignment"}
            </h2>

            <form onSubmit={saveAssignment} className="mt-5 space-y-4">
              <label className="block text-sm font-semibold">
                Title
                <input
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#ddd8f0] px-3 py-2.5 font-normal outline-none focus:border-[#5b43b5] focus:ring-2 focus:ring-[#5b43b5]/20"
                />
              </label>

              <label className="block text-sm font-semibold">
                Description
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#ddd8f0] px-3 py-2.5 font-normal outline-none focus:border-[#5b43b5] focus:ring-2 focus:ring-[#5b43b5]/20"
                />
              </label>

              <label className="block text-sm font-semibold">
                Due date
                <input
                  required
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#ddd8f0] px-3 py-2.5 font-normal outline-none focus:border-[#5b43b5] focus:ring-2 focus:ring-[#5b43b5]/20"
                />
              </label>

              <label className="block text-sm font-semibold">
                Google Drive link
                <input
                  required
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={driveUrl}
                  onChange={(event) => setDriveUrl(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#ddd8f0] px-3 py-2.5 font-normal outline-none focus:border-[#5b43b5] focus:ring-2 focus:ring-[#5b43b5]/20"
                />
              </label>

              <fieldset>
                <legend className="text-sm font-semibold">Assign to</legend>
                <div className="mt-2 flex flex-wrap gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="audience"
                      checked={assignedTo === "all"}
                      onChange={() => setAssignedTo("all")}
                    />
                    All students
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="audience"
                      checked={Array.isArray(assignedTo)}
                      onChange={() => setAssignedTo([])}
                    />
                    Choose students
                  </label>
                </div>

                {Array.isArray(assignedTo) && (
                  <div className="mt-3 grid gap-2 rounded-xl bg-[#f5f3ff] p-3 sm:grid-cols-2">
                    {students.map((student) => (
                      <label
                        key={student.id}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={assignedTo.includes(student.id)}
                          onChange={() => toggleStudent(student.id)}
                        />
                        {student.name}
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#b42318]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    resetForm();
                  }}
                  className="rounded-xl border border-[#ddd8f0] px-4 py-2.5 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#4f46e5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
                >
                  {editingId ? "Save changes" : "Create assignment"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}