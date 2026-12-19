# AssignSpace

**Assignments, simplified.**

AssignSpace is a responsive assignment management dashboard for students and professors. Built with React, TypeScript, Tailwind CSS, and Vite.

## Live Project

- [GitHub Repository](https://github.com/R1dhaa/AssignSpace)

## Features

### Home Page
- Animated educational doodle background
- Interactive spotlight effect on mouse hover
- Student and Professor role selection
- Login dialogs with opening and closing animations
- Dark and light mode
- Animated login loading screen

### Student Dashboard
- View assigned work and due dates
- Open external Google Drive submission links
- Confirm submissions through a two-step dialog
- Track total, pending, and submitted assignments
- View submission progress
- Search, filter, and sort assignments
- Highlight overdue assignments
- Undo a recent submission
- Responsive assignment cards with hover animations

### Professor Dashboard
- Create, edit, and delete assignments
- Add descriptions, due dates, and Drive links
- Assign work to all students or selected students
- View individual student submission statuses
- Track class completion using progress bars
- View assignments created by the logged-in professor

### General
- Seven seeded demo accounts
- Role-based dashboard navigation
- Persistent assignment data using localStorage
- Responsive desktop and mobile layouts
- Keyboard focus styles
- Reduced motion support for background animations
- Client-side routing with React Router

## Tech Stack

| Technology | Purpose |
|---|---|
| React | User interface and components |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive layouts |
| Vite | Development server and production builds |
| React Router | Page navigation |
| localStorage | Browser data persistence |
| Vercel | Hosting and deployment |

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository.

```bash
git clone https://github.com/R1dhaa/AssignSpace.git
```

Open the project folder.

```bash
cd AssignSpace
```

Install dependencies.

```bash
npm install
```

Start the development server.

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Production Build

Create a production build.

```bash
npm run build
```

Preview the production build locally.

```bash
npm run preview
```

The production files are generated in the `dist` folder.

## Demo Accounts

Select Student or Professor on the home page, then enter the corresponding credentials.

### Professors

| Name | Email | Password |
|---|---|---|
| Amelia Carter | amelia@example.com | amelia123 |
| James Wilson | james@example.com | james123 |

### Students

| Name | Email | Password |
|---|---|---|
| Maya Patel | maya@example.com | maya123 |
| Noah Kim | noah@example.com | noah123 |
| Ava Johnson | ava@example.com | ava123 |
| Ethan Brown | ethan@example.com | ethan123 |
| Sofia Garcia | sofia@example.com | sofia123 |

These accounts are provided for demonstration purposes. Login validation runs in the browser.

## Project Structure

```text
AssignSpace/
├── public/
│   └── school-pattern.svg
├── src/
│   ├── AdminDashboard.tsx
│   ├── StudentDashboard.tsx
│   ├── LoginPage.tsx
│   ├── LoggingInPage.tsx
│   ├── ThemeToggle.tsx
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── seedData.ts
│   └── types.ts
├── index.html
├── package.json
├── vite.config.ts
└── vercel.json
```

## Component Architecture

| Component | Responsibility |
|---|---|
| `App.tsx` | Routing, session state, assignment updates, and submission confirmation |
| `LoginPage.tsx` | Role selection and login dialogs |
| `LoggingInPage.tsx` | Login loading animation |
| `StudentDashboard.tsx` | Student assignments, progress, search, filtering, and sorting |
| `AdminDashboard.tsx` | Professor assignment management and class progress |
| `ThemeToggle.tsx` | Dark and light mode selection |
| `seedData.ts` | Demo accounts, credentials, and initial assignments |
| `types.ts` | Shared TypeScript definitions |
| `index.css` | Global styles, themes, and animations |

## Application Routes

| Route | Page |
|---|---|
| `/` | Home page and role selection |
| `/logging-in` | Login loading screen |
| `/student` | Student dashboard |
| `/professor` | Professor dashboard |

Dashboard access depends on the selected demo account's role.

## Data Persistence

AssignSpace stores assignment data in the browser's localStorage.

| Storage Key | Purpose |
|---|---|
| `assignspace.assignments.v1` | Assignments and submission statuses |
| `assignspace.userId` | Current demo user session |
| `assignspace.theme` | Selected color theme |

Assignment changes survive page refreshes while browser storage remains available.

Data is stored separately for each browser and website origin. Changes made on one device do not automatically appear on another device.

## Design Decisions

### Mock Login

The project uses seeded accounts and browser-based login validation to demonstrate student and professor workflows.

The credentials are included in the frontend for demonstration. A production application would require server-side authentication and authorization.

### Component-Based Structure

Student and professor dashboards are separate components to keep the interface easier to maintain.

### Visual Design

The interface uses a lavender and indigo palette, responsive cards, animated backgrounds, and subtle transitions.

### Local Storage

Local storage keeps the project functional without a backend and preserves assignment changes across refreshes.

## Deployment on Vercel

1. Push the project to GitHub.
2. Open [Vercel](https://vercel.com).
3. Create a new project and import the GitHub repository.
4. Select the Vite preset.
5. Use `npm run build` as the build command.
6. Set the output directory to `dist`.
7. Click **Deploy**.

The `vercel.json` configuration supports refreshing React Router routes.

Future commits pushed to the connected production branch can trigger automatic deployments.

## Demo Walkthrough

1. Open the home page.
2. Select Student and log in with a demo account.
3. Search or filter assignments.
4. Mark an assignment as submitted.
5. Review the updated progress and try Undo.
6. Log out and select Professor.
7. Create or edit an assignment.
8. Review student submission statuses and class progress.
9. Switch between dark and light mode.

## Author

Fatma Ridha