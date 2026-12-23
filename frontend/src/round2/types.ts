export type Role = "student" | "professor";

export type SubmissionType = "individual" | "group";

export interface Account {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  semester: string;
  professorId: string;
  studentIds: string[];
}

export interface CourseGroup {
  id: string;
  courseId: string;
  name: string;
  leaderId: string;
  memberIds: string[];
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  deadline: string;
  oneDriveUrl: string;
  submissionType: SubmissionType;
  createdAt: string;
}

export interface IndividualAcknowledgement {
  assignmentId: string;
  type: "individual";
  studentId: string;
  acknowledgedAt: string;
}

export interface GroupAcknowledgement {
  assignmentId: string;
  type: "group";
  groupId: string;
  acknowledgedBy: string;
  acknowledgedAt: string;
}

export type Acknowledgement =
  | IndividualAcknowledgement
  | GroupAcknowledgement;

export interface Round2Data {
  accounts: Account[];
  courses: Course[];
  groups: CourseGroup[];
  assignments: Assignment[];
  acknowledgements: Acknowledgement[];
}

export interface Session {
  accountId: string;
  role: Role;
  expiresAt: number;
}