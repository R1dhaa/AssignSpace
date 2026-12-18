import type { Assignment, User } from "./types";

export const users: User[] = [
  {
    id: "admin-amelia",
    name: "Amelia Carter",
    email: "amelia@example.com",
    role: "admin",
  },
  {
    id: "admin-james",
    name: "James Wilson",
    email: "james@example.com",
    role: "admin",
  },
  {
    id: "student-1",
    name: "Maya Patel",
    email: "maya@example.com",
    role: "student",
  },
  {
    id: "student-2",
    name: "Noah Kim",
    email: "noah@example.com",
    role: "student",
  },
  {
    id: "student-3",
    name: "Ava Johnson",
    email: "ava@example.com",
    role: "student",
  },
  {
    id: "student-4",
    name: "Ethan Brown",
    email: "ethan@example.com",
    role: "student",
  },
  {
    id: "student-5",
    name: "Sofia Garcia",
    email: "sofia@example.com",
    role: "student",
  },
];

export const studentIds = users
  .filter((user) => user.role === "student")
  .map((user) => user.id);

export const initialAssignments: Assignment[] = [
  {
    id: "assignment-1",
    title: "Web Design Principles",
    description: "Create a one-page layout using hierarchy, spacing, and color.",
    dueDate: "2026-12-22",
    driveUrl: "https://drive.google.com/",
    createdBy: "admin-amelia",
    assignedTo: "all",
    submissions: {
      "student-1": "submitted",
      "student-2": "pending",
      "student-3": "submitted",
      "student-4": "pending",
      "student-5": "pending",
    },
  },
  {
    id: "assignment-2",
    title: "React Components",
    description: "Build a reusable card component and document its props.",
    dueDate: "2026-12-26",
    driveUrl: "https://drive.google.com/",
    createdBy: "admin-amelia",
    assignedTo: ["student-1", "student-2", "student-3"],
    submissions: {
      "student-1": "pending",
      "student-2": "submitted",
      "student-3": "pending",
    },
  },
  {
    id: "assignment-3",
    title: "JavaScript Fundamentals",
    description: "Solve the practice problems and upload your answers.",
    dueDate: "2026-12-24",
    driveUrl: "https://drive.google.com/",
    createdBy: "admin-james",
    assignedTo: "all",
    submissions: {
      "student-1": "submitted",
      "student-2": "submitted",
      "student-3": "pending",
      "student-4": "pending",
      "student-5": "submitted",
    },
  },
];

export const demoCredentials: Record<string, string> = {
  "amelia@example.com": "amelia123",
  "james@example.com": "james123",
  "maya@example.com": "maya123",
  "noah@example.com": "noah123",
  "ava@example.com": "ava123",
  "ethan@example.com": "ethan123",
  "sofia@example.com": "sofia123",
};