export type Role = "admin" | "student";

export type SubmissionStatus = "pending" | "submitted";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Assignment = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  driveUrl: string;
  createdBy: string;
  assignedTo: "all" | string[];
  submissions: Record<string, SubmissionStatus>;
};

