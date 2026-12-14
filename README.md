# QuickNotes

A full-stack MERN note-taking web application with user authentication, note priority management (`low`, `medium`, `high`), pinning, search, and filtering. QuickNotes solves the problem of disorganized personal notes by giving each user a private, authenticated workspace where ideas can be captured, prioritized, pinned, and retrieved quickly.

---

## Features and Functionality

- **Multi-User Authentication (Sign Up & Sign In):**
  - Account registration (`POST /api/auth/signup`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing and JWT bearer tokens.
  - Duplicate-submission guards on the UI (`AuthForm.jsx`) and normalized unique email enforcement on the backend (`User.js`, `auth.js`).
  - Per-user note isolation via `requireAuth` middleware so each user only views, creates, updates, and deletes their own notes.
- **Note CRUD & Organization:**
  - Create, read, update, and delete notes (`GET`, `POST`, `PATCH`, `DELETE /api/notes`).
  - **Priority Levels:** Assign and filter notes by `low`, `medium`, or `high` priority.
  - **Pinning & Search:** Pin important notes to the top and filter notes in real time by keyword or priority.
- **Validation & Error Handling:**
  - Server-side input validation (required fields, email normalization, password length and bcrypt 72-byte limit check) returning clear HTTP `400` / `401` status responses.
  - Frontend loading and error state handling across authentication and note actions.

---

## Technologies Used

- **Frontend:** React.js (Vite), JavaScript (ES6+), CSS3 (`client/` on port `5173`)
- **Backend:** Node.js, Express.js (`server/` on port `5000`)
- **Database:** MongoDB with Mongoose ODM (`quicknotes` database: `users` and `notes` collections)
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`
- **AI Development Assistant:** Code0 VS Code Extension (`frigga.code0`)

---

## Application Architecture

```text
quicknotes/
├── client/                     # React + Vite frontend (port 5173)
│   └── src/
│       ├── components/
│       │   ├── AuthForm.jsx    # Sign In / Sign Up form with submit guards
│       │   ├── NoteCard.jsx    # Individual note display with priority & actions
│       │   ├── NoteForm.jsx    # Create / edit note form with priority selector
│       │   ├── NoteList.jsx    # Renders pinned and filtered note collections
│       │   └── SearchFilter.jsx# Search bar and priority filter controls
│       ├── api.js              # Fetch wrapper attaching JWT Authorization headers
│       ├── App.jsx             # Root state, auth session handling, and layout
│       └── styles.css          # Application styling
├── server/                     # Node.js + Express backend (port 5000)
│   └── src/
│       ├── middleware/
│       │   └── requireAuth.js  # Verifies JWT Bearer token and sets req.userId
│       ├── models/
│       │   ├── Note.js         # Note schema (title, content, priority, isPinned, userId)
│       │   └── User.js         # User schema (name, unique lowercase email, password)
│       ├── routes/
│       │   ├── auth.js         # /api/auth/signup, /api/auth/login, /api/auth/me
│       │   └── notes.js        # Protected /api/notes CRUD endpoints scoped to userId
│       └── index.js            # Express app setup, MongoDB connection, route mounting
└── README.md

Setup and Installation Instructions
Prerequisites
Node.js (v18+ recommended)
MongoDB running locally on mongodb://localhost:27017

1. Clone the Repository
git clone [https://github.com/Yogitha-pendem/quicknotes.git](https://github.com/Yogitha-pendem/quicknotes.git)
cd quicknotes

2. Install Dependencies
npm --prefix server install
npm --prefix client install

3. Configure Environment Variables
Create server/.env (see server/.env.example) and add:
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quicknotes
JWT_SECRET=your_strong_secret_key_here


## Instructions to Run the Application

1. Start the Backend Server (port `5000`):**
   ```bash
   npm --prefix server run dev

 * Start the Frontend Development Server (port 5173) in a second terminal:
   npm --prefix client run dev

 * Open in Browser:
   Visit http://localhost:5173/, create an account via Sign Up, and start creating and filtering notes.

## Screenshots / Demonstration

### 1. User Sign In
![Sign In Screen](screenshots/signin.png)

### 2. Notes Dashboard & Priority Management
![Notes Dashboard](screenshots/dashboard.png)

### 3. Pinned Notes & Priority Filtering
![Pinned Notes and Priority Filter](screenshots/pinned-and-filter.png)

### 4. MongoDB Database Verification (`users` & `notes`)
![MongoDB Users Collection](screenshots/mongodb-users.png)
![MongoDB Notes Collection](screenshots/mongodb-notes.png)

AI Development Experience (Code0 VS Code Extension)
I used the Code0 VS Code Extension (frigga.code0) as an iterative pair-programming assistant while keeping full control over architecture, environment configuration, and verification. Every AI-proposed change was reviewed in diffs, tested locally against MongoDB Compass (localhost:27017), and verified in the browser before committing to GitHub.

Specific Tasks Completed with Code0

 * Frontend Component Refactoring (App.jsx -> Modular Components)

   * How Code0 Helped: Assisted in splitting the monolithic UI into focused components (NoteCard.jsx, NoteForm.jsx, NoteList.jsx, and SearchFilter.jsx) with clear prop boundaries.
   * Independent Verification: Verified npm --prefix client run build succeeded without errors and tested creating, editing, pinning, searching, and deleting notes in http://localhost:5173/.
   * Outcome: Cleaner, maintainable React component structure with identical user-facing behavior.


 * Note Priority Feature (low, medium, high)

   * How Code0 Helped: Added priority schema validation in server/src/models/Note.js, updated /api/notes endpoints in server/src/routes/notes.js, and wired priority selection and filtering in NoteForm.jsx, NoteCard.jsx, and SearchFilter.jsx.
   * Independent Verification: Created notes with each priority level in the browser, refreshed the page to confirm persistence, and inspected documents in MongoDB Compass (quicknotes > notes) to confirm "priority" values were stored accurately.
   * Outcome: Full end-to-end priority tagging and filtering across frontend, API, and database.

 * Multi-User Authentication & Per-User Note Isolation

   * How Code0 Helped: Generated User.js, requireAuth.js, routes/auth.js, and AuthForm.jsx, added userId scoping to all /api/notes routes, and enforced duplicate-submission guards and bcrypt's 72-byte password length validation.
   * Independent Verification: Resolved JWT_SECRET configuration in server/.env, registered two separate test accounts (ram and Sita), verified that each user only sees their own notes in the UI, and confirmed hashed passwords and userId references in MongoDB Compass (quicknotes > users and quicknotes > notes).
   * Outcome: Secure multi-user Sign Up / Sign In with strict per-user data isolation.

 * Security & Production Build Verification

   * How Code0 Helped: Ran a security review on the authentication flow that identified bcrypt's 72-byte input truncation edge case and added server-side password byte-length validation.
   * Independent Verification: Confirmed zero dependency vulnerabilities in server, ran npm --prefix client run build cleanly, and verified .env and .code0/ remain excluded via .gitignore before pushing to main.
   * Outcome: Production-ready build and clean public GitHub repository.

Known Limitations
 * Rate limiting on /api/auth/login and /api/auth/signup is not enabled for local development and should be added before public cloud deployment.
 * Password reset / forgot-password email recovery is outside the current scope of this MVP.