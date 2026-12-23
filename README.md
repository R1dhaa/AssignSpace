# AssignSpace

**Assignments, simplified.**

AssignSpace is a responsive React and TypeScript frontend for managing courses and assignment acknowledgements. Round 2 adds role-based access, course pages, and group workflows to the original dashboard concept.

## Project links

- [GitHub repository](https://github.com/R1dhaa/AssignSpace)
- Deployment is hosted on Vercel. Add the production URL here after the Round 2 deployment is ready.

## Features

### Accounts and navigation

- Log in or register as a student or professor
- Validate form inputs and use a simulated JWT-style session with expiry
- Protect role-specific routes and restore the session after refresh
- Switch between light and dark themes

### Professors

- Browse assigned courses and open a course page
- Create and edit assignments with a title, description, deadline, OneDrive link, and individual or group submission type
- View acknowledgement counts, progress, and individual or group details

### Students

- Browse enrolled courses and view assignment details and deadlines
- Open the assignment's OneDrive link
- Confirm individual acknowledgements and see their timestamps
- Create or join a course group and view its leader and members
- Let the group leader acknowledge for the group; members can see who acknowledged and when
- View course progress and overdue indicators

### Interface

- Responsive layouts, animated school doodles, and cursor illumination
- Keyboard focus styles and reduced-motion support
- Browser-local persistence for demo data and theme preferences

## Tech stack

| Technology | Purpose |
|---|---|
| React and TypeScript | Components and typed application data |
| Vite | Development server and production builds |
| React Router | Client-side navigation |
| CSS and Tailwind CSS | Styling and responsive layouts |
| localStorage | Browser-local demo data and sessions |
| Vercel | Hosting |

## Run locally

Install Node.js and npm, then clone the repository.

```bash
git clone https://github.com/R1dhaa/AssignSpace.git
cd AssignSpace/frontend
npm install
npm run dev
```

Open the URL printed by Vite. For a production build and local preview, run

```bash
npm run build
npm run preview
```

The build output is in `frontend/dist`.

## Demo accounts

Choose the matching role on the login screen.

| Role | Name | Email | Password |
|---|---|---|---|
| Professor | Amelia | amelia@example.com | amelia123 |
| Professor | James | james@example.com | james123 |
| Student | Maya | maya@example.com | maya123 |
| Student | Noah | noah@example.com | noah123 |
| Student | Ava | ava@example.com | ava123 |
| Student | Ethan | ethan@example.com | ethan123 |
| Student | Sofia | sofia@example.com | sofia123 |

Maya leads Team Nova in Web Development, and Noah is a member. Ava starts without a group in that course. Newly registered accounts start without course enrollment.

## Suggested demo walkthrough

1. Show the login screen, role selection, background effect, and theme switch.
2. Log in as Amelia and open Web Development. Create an individual assignment, edit it, and show submission details.
3. Log out and log in as Maya. Open Web Development, acknowledge the new assignment, and confirm.
4. As Maya, acknowledge the group assignment for Team Nova.
5. Log in as Noah and show the group acknowledgement and timestamp. As Ava, show the option to create or join a group.
6. Return to Amelia's course page to show the updated progress. Refresh to demonstrate persistence.

Use the same browser and website URL throughout the walkthrough so the accounts share the same local demo data.

## Routes

| Route | Page |
|---|---|
| `/` | Login and registration |
| `/student` | Student courses |
| `/student/courses/:courseId` | Student assignments and groups |
| `/professor` | Professor courses |
| `/professor/courses/:courseId` | Assignment management and progress |

## Project structure

```text
AssignSpace/
├── README.md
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
    │       └── *.css
    ├── package.json
    └── vercel.json
```

## Persistence and security

`assignspace.round2.data` stores demo accounts, courses, groups, assignments, and acknowledgements. `assignspace.round2.session` stores the simulated session, and `assignspace.theme` stores the theme preference.

Data persists across refreshes in the same browser and origin. Different browsers, devices, and deployment URLs have separate storage. Clearing site data resets the demo to its seed data.

Authentication and authorization run in the browser for demonstration. The token is not cryptographically signed, and demo passwords are stored in frontend data. A production system needs server-side authentication, authorization, and shared storage. OneDrive links open externally; AssignSpace records acknowledgements without uploading files.

## Deploy on Vercel

Connect the GitHub repository to a Vercel project and configure

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Install Command | `npm install --include=dev` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

The `frontend/vercel.json` rewrite supports refreshing client-side routes. Push a branch to create a preview, then merge into the configured production branch to update the live site.

## Author

Fatma Ridha

