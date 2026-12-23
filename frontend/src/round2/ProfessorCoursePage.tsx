import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import type {
  Account,
  Assignment,
  Round2Data,
  SubmissionType,
} from "./types";

import "./professor.css";

interface Props {
  data: Round2Data;
  account: Account;
  onSave: (data: Round2Data) => boolean;
}

interface AssignmentForm {
  title: string;
  description: string;
  deadline: string;
  oneDriveUrl: string;
  submissionType: SubmissionType;
}

const emptyForm: AssignmentForm = {
  title: "",
  description: "",
  deadline: "",
  oneDriveUrl: "",
  submissionType: "individual",
};

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Invalid date"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function toLocalInput(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function validLink(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export default function ProfessorCoursePage({
  data,
  account,
  onSave,
}: Props) {
  const { courseId } = useParams();

  const course = data.courses.find(
    (item) =>
      item.id === courseId &&
      item.professorId === account.id
  );

  const [form, setForm] = useState<AssignmentForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(""), 3000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!course || account.role !== "professor") {
    return <Navigate to="/professor" replace />;
  }

  const assignments = data.assignments.filter(
    (item) => item.courseId === course.id
  );

  const groups = data.groups.filter(
    (item) => item.courseId === course.id
  );

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setFormOpen(true);
  }

  function openEdit(assignment: Assignment) {
    setForm({
      title: assignment.title,
      description: assignment.description,
      deadline: toLocalInput(assignment.deadline),
      oneDriveUrl: assignment.oneDriveUrl,
      submissionType: assignment.submissionType,
    });

    setEditingId(assignment.id);
    setError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setError("");
  }

  function updateField<K extends keyof AssignmentForm>(
    field: K,
    value: AssignmentForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Enter a title and description.");
      return;
    }

    if (
      !form.deadline ||
      Number.isNaN(new Date(form.deadline).getTime())
    ) {
      setError("Choose a valid deadline.");
      return;
    }

    if (!validLink(form.oneDriveUrl.trim())) {
      setError("Enter a valid HTTPS assignment link.");
      return;
    }

    const existing = data.assignments.find(
      (item) =>
        item.id === editingId &&
        item.courseId === course?.id
    );

    if (editingId && !existing) {
      setError("This assignment could not be found.");
      return;
    }

    const assignment: Assignment = {
      id: existing?.id ?? crypto.randomUUID(),
      courseId: course!.id,
      title: form.title.trim(),
      description: form.description.trim(),
      deadline: new Date(form.deadline).toISOString(),
      oneDriveUrl: form.oneDriveUrl.trim(),
      submissionType: form.submissionType,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    const updatedData: Round2Data = {
      ...data,
      assignments: editingId
        ? data.assignments.map((item) =>
            item.id === editingId ? assignment : item
          )
        : [...data.assignments, assignment],
    };

    if (!onSave(updatedData)) {
      setError("Could not save the assignment. Please try again.");
      return;
    }

    setToast(
      editingId ? "Assignment updated." : "Assignment created."
    );

    closeForm();
  }

  function getProgress(assignment: Assignment) {
    const acknowledgements = data.acknowledgements.filter(
      (item) => item.assignmentId === assignment.id
    );

    if (assignment.submissionType === "group") {
      const submittedIds = new Set(
        acknowledgements
          .filter((item) => item.type === "group")
          .map((item) => item.groupId)
      );

      return {
        submitted: groups.filter((group) =>
          submittedIds.has(group.id)
        ).length,
        total: groups.length,
      };
    }

    const submittedIds = new Set(
      acknowledgements
        .filter((item) => item.type === "individual")
        .map((item) => item.studentId)
    );

    return {
      submitted: course!.studentIds.filter((id) =>
        submittedIds.has(id)
      ).length,
      total: course!.studentIds.length,
    };
  }

  function accountName(id: string) {
    return data.accounts.find((item) => item.id === id)?.name
      ?? "Unknown user";
  }

  return (
    <main className="r2-workspace">
      <section className="r2-workspace-content">
        <Link className="r2-back-link" to="/professor">
          ← Back to courses
        </Link>

        <p className="r2-eyebrow">{course.code}</p>

        <h1>{course.title}</h1>

        <p className="r2-workspace-subtitle">
          {course.semester} · {course.studentIds.length} students
        </p>

        <div className="r2-prof-heading">
          <div>
            <h2>Assignments</h2>
            <p>{assignments.length} assignments in this course</p>
          </div>

          <button
            type="button"
            className="r2-primary-button"
            onClick={openCreate}
          >
            + Create assignment
          </button>
        </div>

        {formOpen && (
          <form
            className="r2-assignment-form"
            onSubmit={handleSubmit}
          >
            <h2>
              {editingId ? "Edit assignment" : "Create assignment"}
            </h2>

            <label>
              Assignment title
              <input
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="e.g. Final Website Project"
                required
              />
            </label>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe the assignment"
                rows={4}
                required
              />
            </label>

            <label>
              Deadline
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={(event) =>
                  updateField("deadline", event.target.value)
                }
                required
              />
            </label>

            <label>
              OneDrive link
              <input
                type="url"
                value={form.oneDriveUrl}
                onChange={(event) =>
                  updateField("oneDriveUrl", event.target.value)
                }
                placeholder="https://onedrive.live.com/..."
                required
              />
            </label>

            <label>
              Submission type
              <select
                value={form.submissionType}
                onChange={(event) =>
                  updateField(
                    "submissionType",
                    event.target.value as SubmissionType
                  )
                }
              >
                <option value="individual">Individual</option>
                <option value="group">Group</option>
              </select>
            </label>

            {error && (
              <p className="r2-form-error" role="alert">
                {error}
              </p>
            )}

            <div className="r2-form-actions">
              <button
                type="button"
                className="r2-secondary-button"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="r2-primary-button"
              >
                {editingId ? "Save changes" : "Create assignment"}
              </button>
            </div>
          </form>
        )}

        {assignments.length === 0 && (
          <div className="r2-empty-state">
            <h3>No assignments yet</h3>
            <p>Create your first assignment to get started.</p>
          </div>
        )}

        <div className="r2-assignment-list">
          {assignments.map((assignment) => {
            const { submitted, total } = getProgress(assignment);

            const percent = total
              ? Math.round((submitted / total) * 100)
              : 0;

            const overdue =
              new Date(assignment.deadline).getTime() < Date.now();

            return (
              <article
                key={assignment.id}
                className="r2-assignment-card"
              >
                <div className="r2-assignment-top">
                  <span className="r2-type-badge">
                    {assignment.submissionType === "group"
                      ? "Group"
                      : "Individual"}
                  </span>

                  <button
                    type="button"
                    className="r2-secondary-button"
                    onClick={() => openEdit(assignment)}
                  >
                    Edit
                  </button>
                </div>

                <h3>{assignment.title}</h3>

                <p>{assignment.description}</p>

                <div className="r2-assignment-deadline">
                  Due {formatDate(assignment.deadline)}
                  {overdue && (
                    <span className="r2-overdue">Overdue</span>
                  )}
                </div>

                <a
                  href={assignment.oneDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="r2-resource-link"
                >
                  Open OneDrive ↗
                </a>

                <div className="r2-progress-heading">
                  <span>Submission progress</span>
                  <strong>{submitted} of {total}</strong>
                </div>

                <div
                  className="r2-progress-track"
                  role="progressbar"
                  aria-label={`${assignment.title} submissions`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                >
                  <div
                    className={
                      percent === 100
                        ? "r2-progress-fill complete"
                        : "r2-progress-fill"
                    }
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <details className="r2-submission-details">
                  <summary>View submission details</summary>

                  {assignment.submissionType === "individual" ? (
                    course.studentIds.map((studentId) => {
                      const ack = data.acknowledgements.find(
                        (item) =>
                          item.type === "individual" &&
                          item.assignmentId === assignment.id &&
                          item.studentId === studentId
                      );

                      return (
                        <div
                          key={studentId}
                          className="r2-submission-row"
                        >
                          <span>{accountName(studentId)}</span>
                          <span>
                            {ack
                              ? `Acknowledged ${formatDate(ack.acknowledgedAt)}`
                              : "Pending"}
                          </span>
                        </div>
                      );
                    })
                  ) : groups.length === 0 ? (
                    <p>No groups created yet.</p>
                  ) : (
                    groups.map((group) => {
                      const ack = data.acknowledgements.find(
                        (item) =>
                          item.type === "group" &&
                          item.assignmentId === assignment.id &&
                          item.groupId === group.id
                      );

                      return (
                        <div
                          key={group.id}
                          className="r2-submission-row"
                        >
                          <span>{group.name}</span>
                          <span>
                            {ack && ack.type === "group"
                              ? `Acknowledged by ${accountName(ack.acknowledgedBy)} on ${formatDate(ack.acknowledgedAt)}`
                              : "Pending"}
                          </span>
                        </div>
                      );
                    })
                  )}
                </details>
              </article>
            );
          })}
        </div>
      </section>

      {toast && (
        <div className="r2-toast" role="status">
          ✓ {toast}
        </div>
      )}
    </main>
  );
}