import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import type {
  Account,
  Assignment,
  Round2Data,
} from "./types";

import "./professor.css";
import "./student.css";

interface Props {
  data: Round2Data;
  account: Account;
  onSave: (data: Round2Data) => boolean;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function StudentCoursePage({
  data,
  account,
  onSave,
}: Props) {
  const { courseId } = useParams();

  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [groupPanel, setGroupPanel] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const course = data.courses.find(
    (item) =>
      item.id === courseId &&
      item.studentIds.includes(account.id)
  );

  if (!course || account.role !== "student") {
    return <Navigate to="/student" replace />;
  }

  const assignments = data.assignments.filter(
    (item) => item.courseId === course.id
  );

  const groups = data.groups.filter(
    (item) => item.courseId === course.id
  );

  const myGroup = groups.find(
    (item) => item.memberIds.includes(account.id)
  );

  function getName(id: string) {
    return data.accounts.find((item) => item.id === id)?.name
      ?? "Unknown student";
  }

  function getAcknowledgement(assignment: Assignment) {
    return data.acknowledgements.find((item) => {
      if (item.assignmentId !== assignment.id) return false;

      if (assignment.submissionType === "individual") {
        return item.type === "individual" &&
          item.studentId === account.id;
      }

      return item.type === "group" &&
        item.groupId === myGroup?.id;
    });
  }

  function acknowledge(assignment: Assignment) {
    if (getAcknowledgement(assignment)) {
      setConfirmId(null);
      return;
    }

    if (
      assignment.submissionType === "group" &&
      (!myGroup || myGroup.leaderId !== account.id)
    ) {
      setError("Only the group leader can acknowledge this assignment.");
      return;
    }

    const acknowledgedAt = new Date().toISOString();

    const acknowledgement =
      assignment.submissionType === "group" && myGroup
        ? {
            assignmentId: assignment.id,
            type: "group" as const,
            groupId: myGroup.id,
            acknowledgedBy: account.id,
            acknowledgedAt,
          }
        : {
            assignmentId: assignment.id,
            type: "individual" as const,
            studentId: account.id,
            acknowledgedAt,
          };

    const saved = onSave({
      ...data,
      acknowledgements: [
        ...data.acknowledgements,
        acknowledgement,
      ],
    });

    if (!saved) {
      setError("Could not save your acknowledgement.");
      return;
    }

    setConfirmId(null);
    setError("");
    setToast("Assignment acknowledged successfully.");
  }

  function createGroup() {
    setError("");

    if (myGroup) {
      setError("You already belong to a group in this course.");
      return;
    }

    const name = groupName.trim();

    if (name.length < 2) {
      setError("Enter a group name with at least 2 characters.");
      return;
    }

    if (
      groups.some(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      setError("A group with that name already exists.");
      return;
    }

    const saved = onSave({
      ...data,
      groups: [
        ...data.groups,
        {
          id: crypto.randomUUID(),
          courseId: course!.id,
          name,
          leaderId: account.id,
          memberIds: [account.id],
        },
      ],
    });

    if (!saved) {
      setError("Could not save the group.");
      return;
    }

    setGroupName("");
    setToast("Group created.");
  }

  function joinGroup(groupId: string) {
    setError("");

    if (myGroup) return;

    const group = groups.find((item) => item.id === groupId);
    if (!group) return;

    const saved = onSave({
      ...data,
      groups: data.groups.map((item) =>
        item.id === groupId
          ? {
              ...item,
              memberIds: [...item.memberIds, account.id],
            }
          : item
      ),
    });

    if (!saved) {
      setError("Could not join the group.");
      return;
    }

    setToast("You joined the group.");
  }

  const completed = assignments.filter(
    (item) => getAcknowledgement(item)
  ).length;

  const percent = assignments.length
    ? Math.round((completed / assignments.length) * 100)
    : 0;

  return (
    <main className="r2-workspace">
      <section className="r2-workspace-content">
        <Link className="r2-back-link" to="/student">
          ← Back to courses
        </Link>

        <p className="r2-eyebrow">{course.code}</p>
        <h1>{course.title}</h1>

        <p className="r2-workspace-subtitle">
          {course.semester} · Your assignments
        </p>

        <div className="r2-student-summary">
          <div>
            <span>Assignments</span>
            <strong>{assignments.length}</strong>
          </div>

          <div>
            <span>Pending</span>
            <strong>{assignments.length - completed}</strong>
          </div>

          <div>
            <span>Completed</span>
            <strong>{completed} of {assignments.length}</strong>
          </div>
        </div>

        <div className="r2-progress-heading">
          <span>Course progress</span>
          <strong>{percent}%</strong>
        </div>

        <div
          className="r2-progress-track"
          role="progressbar"
          aria-label="Course progress"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`r2-progress-fill ${percent === 100 ? "complete" : ""}`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="r2-prof-heading">
          <h2>Course group</h2>

          <button
            type="button"
            className="r2-secondary-button"
            onClick={() => {
              setGroupPanel(!groupPanel);
              setError("");
            }}
            aria-expanded={groupPanel}
          >
            {groupPanel ? "Close groups" : "View groups"}
          </button>
        </div>

        {groupPanel && (
          <section className="r2-group-panel">
            {myGroup ? (
              <>
                <h3>{myGroup.name}</h3>
                <p>Leader: {getName(myGroup.leaderId)}</p>

                <ul>
                  {myGroup.memberIds.map((id) => (
                    <li key={id}>
                      {getName(id)}
                      {id === myGroup.leaderId ? " · Leader" : ""}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h3>Create a group</h3>

                <form
                  className="r2-group-create"
                  onSubmit={(event) => {
                    event.preventDefault();
                    createGroup();
                  }}
                >
                  <input
                    value={groupName}
                    onChange={(event) => setGroupName(event.target.value)}
                    placeholder="Group name"
                    aria-label="Group name"
                    maxLength={60}
                    required
                  />

                  <button className="r2-primary-button" type="submit">
                    Create group
                  </button>
                </form>

                <h3>Join a group</h3>

                {groups.length === 0 && (
                  <p>No groups available yet.</p>
                )}

                {groups.map((group) => (
                  <div className="r2-submission-row" key={group.id}>
                    <span>
                      {group.name} · {group.memberIds.length} members
                    </span>

                    <button
                      type="button"
                      className="r2-secondary-button"
                      onClick={() => joinGroup(group.id)}
                    >
                      Join
                    </button>
                  </div>
                ))}
              </>
            )}
          </section>
        )}

        <div className="r2-prof-heading">
          <h2>Assignments</h2>
          <p>{assignments.length} total</p>
        </div>

        {error && (
          <p className="r2-form-error" role="alert">{error}</p>
        )}

        {assignments.length === 0 && (
          <div className="r2-empty-state">
            <h3>No assignments yet</h3>
            <p>Your professor's assignments will appear here.</p>
          </div>
        )}

        <div className="r2-assignment-list">
          {assignments.map((assignment) => {
            const ack = getAcknowledgement(assignment);
            const needsGroup =
              assignment.submissionType === "group" && !myGroup;

            const isMemberOnly =
              assignment.submissionType === "group" &&
              myGroup &&
              myGroup.leaderId !== account.id;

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

                  <span className={ack ? "r2-status-done" : "r2-status-pending"}>
                    {ack ? "✓ Acknowledged" : "Pending"}
                  </span>
                </div>

                <h3>{assignment.title}</h3>
                <p>{assignment.description}</p>

                <div className="r2-assignment-deadline">
                  Due {formatDate(assignment.deadline)}

                  {overdue && !ack && (
                    <span className="r2-overdue">Overdue</span>
                  )}
                </div>

                <a
                  className="r2-resource-link"
                  href={assignment.oneDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open OneDrive ↗
                </a>

                {ack && (
                  <p className="r2-ack-message">
                    {ack.type === "group"
                      ? `Acknowledged by ${getName(ack.acknowledgedBy)} on ${formatDate(ack.acknowledgedAt)}`
                      : `Acknowledged on ${formatDate(ack.acknowledgedAt)}`}
                  </p>
                )}

                {!ack && needsGroup && (
                  <div className="r2-student-notice">
                    <p>
                      You are not part of any group. Create or join one to submit this assignment.
                    </p>

                    <button
                      type="button"
                      className="r2-secondary-button"
                      onClick={() => setGroupPanel(true)}
                    >
                      Create or join group
                    </button>
                  </div>
                )}

                {!ack && isMemberOnly && (
                  <p className="r2-student-notice">
                    Only your group leader can acknowledge this assignment.
                  </p>
                )}

                {!ack && !needsGroup && !isMemberOnly && (
                  confirmId === assignment.id ? (
                    <div className="r2-confirm-box">
                      <p>
                        Confirm acknowledgement
                        {assignment.submissionType === "group"
                          ? " for your entire group?"
                          : "?"}
                      </p>

                      <div className="r2-form-actions">
                        <button
                          type="button"
                          className="r2-secondary-button"
                          onClick={() => setConfirmId(null)}
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          className="r2-primary-button"
                          onClick={() => acknowledge(assignment)}
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="r2-primary-button r2-ack-button"
                      onClick={() => {
                        setError("");
                        setConfirmId(assignment.id);
                      }}
                    >
                      Acknowledge assignment
                    </button>
                  )
                )}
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