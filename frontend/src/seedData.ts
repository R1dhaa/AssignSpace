import type { Round2Data } from "./round2/types";

export const initialData: Round2Data = {
  accounts: [
    {
      id: "prof-1",
      name: "Amelia",
      email: "amelia@example.com",
      password: "amelia123",
      role: "professor",
    },
    {
      id: "prof-2",
      name: "James",
      email: "james@example.com",
      password: "james123",
      role: "professor",
    },
    {
      id: "student-1",
      name: "Maya",
      email: "maya@example.com",
      password: "maya123",
      role: "student",
    },
    {
      id: "student-2",
      name: "Noah",
      email: "noah@example.com",
      password: "noah123",
      role: "student",
    },
    {
      id: "student-3",
      name: "Ava",
      email: "ava@example.com",
      password: "ava123",
      role: "student",
    },
    {
      id: "student-4",
      name: "Ethan",
      email: "ethan@example.com",
      password: "ethan123",
      role: "student",
    },
    {
      id: "student-5",
      name: "Sofia",
      email: "sofia@example.com",
      password: "sofia123",
      role: "student",
    },
  ],

  courses: [
    {
      id: "course-1",
      code: "WEB101",
      title: "Web Development",
      semester: "Semester 2",
      professorId: "prof-1",
      studentIds: [
        "student-1",
        "student-2",
        "student-3",
        "student-4",
        "student-5",
      ],
    },
    {
      id: "course-2",
      code: "UX102",
      title: "UI/UX Design",
      semester: "Semester 2",
      professorId: "prof-1",
      studentIds: [
        "student-1",
        "student-2",
        "student-3",
      ],
    },
    {
      id: "course-3",
      code: "JS103",
      title: "JavaScript Fundamentals",
      semester: "Semester 2",
      professorId: "prof-2",
      studentIds: [
        "student-3",
        "student-4",
        "student-5",
      ],
    },
  ],

  groups: [
    {
      id: "group-1",
      courseId: "course-1",
      name: "Team Nova",
      leaderId: "student-1",
      memberIds: [
        "student-1",
        "student-2",
      ],
    },
  ],

  assignments: [
    {
      id: "assignment-1",
      courseId: "course-1",
      title: "Responsive Portfolio",
      description:
        "Build a responsive portfolio website using HTML, CSS, and JavaScript.",
      deadline: "2026-12-28T23:59:00",
      oneDriveUrl: "https://onedrive.live.com/",
      submissionType: "individual",
      createdAt: "2026-12-15T10:00:00",
    },
    {
      id: "assignment-2",
      courseId: "course-1",
      title: "Team Website Project",
      description:
        "Work together to design and build a complete website. Upload your team's work to OneDrive.",
      deadline: "2026-12-30T23:59:00",
      oneDriveUrl: "https://onedrive.live.com/",
      submissionType: "group",
      createdAt: "2026-12-16T10:00:00",
    },
    {
      id: "assignment-3",
      courseId: "course-2",
      title: "Mobile App Wireframe",
      description:
        "Create a mobile app wireframe with a clear user flow and consistent visual design.",
      deadline: "2027-01-04T17:00:00",
      oneDriveUrl: "https://onedrive.live.com/",
      submissionType: "individual",
      createdAt: "2026-12-17T10:00:00",
    },
    {
      id: "assignment-4",
      courseId: "course-3",
      title: "JavaScript Quiz App",
      description:
        "Build an interactive quiz app using JavaScript functions, arrays, and DOM events.",
      deadline: "2027-01-06T18:00:00",
      oneDriveUrl: "https://onedrive.live.com/",
      submissionType: "individual",
      createdAt: "2026-12-18T10:00:00",
    },
  ],

  acknowledgements: [],
};