# AssignSpace

AssignSpace is a responsive assignment dashboard with demo views for students and professors. Students can track assignments and confirm submissions. Professors can create assignments, choose students, and follow class progress.

## Run the app

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal.

To create a production build:

```bash
npm run build
```

## Project structure

```text
src/
  AdminDashboard.tsx  Professor assignment management and class progress
  App.tsx             Demo account switcher and student dashboard
  index.css           Tailwind import and global styles
  main.tsx            React app entry point
  seedData.ts         Demo users and initial assignments
  types.ts            Shared TypeScript types
```

## Component architecture

- `App` holds the selected demo user and assignment data. It displays the student view or professor view based on the selected account.
- `AdminDashboard` handles assignment creation, editing, deletion, student selection, and class submission progress.
- `types.ts` defines the shared user, role, assignment, and submission status types.
- `seedData.ts` provides the demo accounts and starting assignments.

## Design decisions

- The app uses a demo account switcher instead of real authentication because this assignment does not require a backend.
- Assignment data is stored in the browser's `localStorage` so changes persist after refresh.
- Google Drive links are external submission links. The app records a student's confirmation; it does not upload files.
- The interface uses responsive layouts and status colors to make assignment progress easy to scan.

## Demo accounts

Use the account selector in the top bar to switch between the seeded students and professors.