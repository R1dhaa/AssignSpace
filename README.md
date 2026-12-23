# AssignSpace

**Assignments, simplified.**

AssignSpace is a responsive assignment management platform for students and professors. Built with React, TypeScript, Vite, and Tailwind CSS, it provides role-based dashboards, course management, and individual and group assignment acknowledgements.

## Project Links

- [GitHub Repository](https://github.com/R1dhaa/AssignSpace)

## Screenshots
<img width="1901" height="856" alt="image" src="https://github.com/user-attachments/assets/c299409c-d44b-4c9b-a52b-ea3c1d2bef79" />
Login Page
<img width="1907" height="857" alt="image" src="https://github.com/user-attachments/assets/bb4f99c6-11a2-4b04-915e-81cf5fceda38" />
Professor Dashboard
<img width="1917" height="842" alt="image" src="https://github.com/user-attachments/assets/60287abc-73fc-46a4-a637-97ab9bf8a87e" />
Student Dashboard

### Login and Registration

![AssignSpace Login](docs/screenshots/login.png)

### Professor Dashboard

![Professor Dashboard](docs/screenshots/professor.png)

### Student Dashboard

![Student Dashboard](docs/screenshots/student.png)

### Group Management

![Group Management](docs/screenshots/groups.png)

## Features

### Authentication

- Student and Professor role selection
- Login and registration
- Email and password validation
- Password visibility toggle
- Simulated JWT-style sessions
- Session expiration
- Protected routes
- Logout

### Professor Dashboard

- View assigned courses
- Open individual course pages
- Create assignments
- Edit existing assignments
- Add assignment titles and descriptions
- Set deadline dates and times
- Attach OneDrive links
- Choose individual or group assignments
- Track acknowledgement progress
- View individual student and group acknowledgement details

### Student Dashboard

- View enrolled courses
- View assignment descriptions and deadlines
- Open OneDrive assignment links
- Confirm individual acknowledgements
- View acknowledgement timestamps
- Track course progress
- Identify pending and overdue assignments

### Group Management

- Create course groups
- Join existing groups
- View group leaders and members
- Allow group leaders to acknowledge assignments
- Display acknowledgement details to group members
- Prompt students without groups to create or join one

### User Interface

- Responsive layouts
- Light and dark modes
- Animated SVG school background
- Interactive purple cursor illumination
- Hover effects and transitions
- Accessible keyboard focus styles
- Reduced-motion support
- Toast notifications

## Tech Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type safety |
| Vite | Development and production builds |
| Tailwind CSS | Styling |
| CSS | Custom designs and animations |
| React Router | Client-side navigation |
| localStorage | Demo data and session persistence |
| Vercel | Deployment |

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/R1dhaa/AssignSpace.git
```

### 2. Open the Frontend Folder

```bash
cd AssignSpace/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the localhost URL displayed in your terminal.

## Production Build

Generate a production build.

```bash
npm run build
```

Preview the production build locally.

```bash
npm run preview
```

The production output is generated inside `frontend/dist`.

## Demo Accounts

Select the matching role on the login screen.

### Professor Accounts

| Name | Email | Password |
|---|---|---|
| Amelia | amelia@example.com | amelia123 |
| James | james@example.com | james123 |

### Student Accounts

| Name | Email | Password |
|---|---|---|
| Maya | maya@example.com | maya123 |
| Noah | noah@example.com | noah123 |
| Ava | ava@example.com | ava123 |
| Ethan | ethan@example.com | ethan123 |
| Sofia | sofia@example.com | sofia123 |

### Recommended Demo Accounts

- **Amelia** — Professor with access to Web Development and UI/UX Design.
- **Maya** — Student and leader of Team Nova.
- **Noah** — Student and member of Team Nova.
- **Ava** — Student who can create or join a group in Web Development.

Newly registered accounts start without enrolled courses.

## Demo Walkthrough

### Professor Workflow

1. Log in as Amelia.
2. Open Web Development.
3. Create a new assignment.
4. Enter a title, description, deadline, and OneDrive link.
5. Choose the submission type.
6. Save the assignment.
7. Edit the assignment.
8. View submission progress and acknowledgement details.

### Individual Student Workflow

1. Log out.
2. Log in as Maya.
3. Open Web Development.
4. Find the assignment created by Amelia.
5. Click Acknowledge assignment.
6. Confirm the acknowledgement.
7. Check the updated status and timestamp.

### Group Workflow

1. Log in as Maya.
2. Open the group assignment in Web Development.
3. Acknowledge it as the leader of Team Nova.
4. Log in as Noah.
5. View the acknowledgement recorded by Maya.
6. Log in as Ava.
7. Create or join a course group.

### Verify Progress

1. Log back in as Amelia.
2. Open Web Development.
3. Expand the assignment submission details.
4. Review individual and group acknowledgement progress.
5. Refresh the page to verify persistence.

Use the same browser and website URL throughout the demo.

## Application Routes

| Route | Description |
|---|---|
| `/` | Login and registration |
| `/student` | Student course dashboard |
| `/student/courses/:courseId` | Student assignments and groups |
| `/professor` | Professor course dashboard |
| `/professor/courses/:courseId` | Professor assignment management |

Protected routes check the current demo session and account role.

## Project Structure

```text
AssignSpace/
├── README.md
├── docs/
│   └── screenshots/
│       ├── login.png
│       ├── professor.png
│       ├── student.png
│       └── groups.png
└── frontend/
    ├── public/
    │   └── school-pattern.svg
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── index.css
    │   ├── seedData.ts
    │   └── round2/
    │       ├── AuthPage.tsx
    │       ├── ProfessorCoursePage.tsx
    │       ├── StudentCoursePage.tsx
    │       ├── session.ts
    │       ├── storage.ts
    │       ├── types.ts
    │       ├── auth.css
    │       ├── workspace.css
    │       ├── professor.css
    │       └── student.css
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.ts
    └── vercel.json
```

## Data Persistence

AssignSpace uses browser localStorage to preserve demo data across page refreshes.

| Storage Key | Purpose |
|---|---|
| `assignspace.round2.data` | Accounts, courses, groups, assignments, and acknowledgements |
| `assignspace.round2.session` | Simulated login session |
| `assignspace.theme` | Light or dark theme preference |

Data is specific to each browser and website origin.

Changes made in one browser or on another device do not automatically synchronize.

Clearing the website's local storage resets the demo data.

## Authentication and Security

This project is a frontend demonstration.

- Demo credentials are included in the frontend.
- Sessions use a simulated JWT-style token.
- Role checks run in the browser.
- Tokens are not cryptographically signed.
- Assignment acknowledgements are stored locally.
- OneDrive links open externally.

A production deployment handling real users would require server-side authentication, authorization, secure password storage, and a shared database.

## Design Decisions

### Role-Based Navigation

Students and professors have separate workspaces with course-specific routes.

### Component-Based Architecture

Authentication, course pages, session management, and storage are organized into reusable modules.

### Visual Design

The interface uses a purple color palette, responsive cards, animated school doodles, and light and dark themes.

### Local Storage

Local storage provides persistent demo workflows without requiring a backend.

## Deployment on Vercel

### 1. Push the Project to GitHub

```bash
git add .
git commit -m "Update AssignSpace"
git push
```

### 2. Import the Repository

Open [Vercel](https://vercel.com/dashboard) and import the GitHub repository.

### 3. Configure Build Settings

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Install Command | `npm install --include=dev` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### 4. Deploy

Click Deploy and wait for the build to finish.

The `frontend/vercel.json` configuration supports refreshing React Router routes.

Push changes to the configured production branch to update the live deployment.

## Demo Video

The Round 2 demo covers

1. Login and role selection
2. Professor course management
3. Assignment creation and editing
4. Individual student acknowledgements
5. Group creation and acknowledgement
6. Professor progress tracking
7. Data persistence and theme switching

## Author

**Fatma Ridha**

---

Built with React, TypeScript, and Vite.
