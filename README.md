# SmartQ Campus — Digital Queue & Verification Management System

SmartQ Campus is a full-stack digital token-based queue and verification management system built for colleges and universities. It eliminates physical queues for examination form verification, scholarship verification, document submission, and administrative approvals.

---

## Key Features

- **Role-Based Access Control:** Separate portals for **Students**, **Staff**, and **Administrators** protected by React Router guards and Cloud Firestore Security Rules.
- **Student Portal:**
  - Registration with unique Roll Number enforcement (Firestore transaction).
  - 4-step **Join Queue** flow (Department → Service → Counter → Confirm).
  - Real-time active token tracking (Current Serving Token, Queue Position, Students Ahead, Estimated Wait Time).
  - QR Code scanner (camera + image upload) and token cancellation.
- **Staff Console:**
  - Counter-specific live queue view in first-come-first-served order.
  - Atomic **CALL NEXT**, **MARK AS COMPLETED**, **SKIP TOKEN**, and **RECALL STUDENT** actions.
- **Admin Panel:**
  - Live campus analytics (students, staff, departments, tokens, average wait time).
  - Department & Counter management (with configurable average service time).
  - Staff account creation, counter assignment, and activation/deactivation.
  - Student directory with search by Roll Number or Name.
  - Queue lifecycle controls (Open / Pause / Close / Safe Daily Reset).
  - Printable **QR Code Generator** (Department & Counter PNG downloads).
  - Daily, Weekly, and Monthly reports with **CSV Export**.
- **Real-Time Notifications:**
  - In-app toast alerts, notification drawer, and opt-in Browser Notifications.

---

## Technology Stack

- **Frontend:** React.js (JavaScript), Vite, Tailwind CSS, React Router
- **Backend & Database:** Firebase Authentication (Email/Password), Cloud Firestore (`onSnapshot` real-time listeners & transactions)
- **QR Codes:** `qrcode.react` (generation), `html5-qrcode` (scanning)
- **Icons:** `lucide-react`
- **Deployment:** Vercel

---

## Project Structure

```
smartq-campus/
├── docs/                  # Architecture, Schema, Testing & Setup guides
├── src/
│   ├── components/        # Reusable UI & Student components
│   ├── context/           # AuthContext & NotificationContext
│   ├── firebase/          # Firebase config & collection constants
│   ├── layouts/           # AuthLayout & DashboardLayout
│   ├── pages/             # Auth, Student, Staff, and Admin pages
│   ├── routes/            # ProtectedRoute & AppRoutes
│   ├── services/          # Auth, Queue, Staff, Admin & Notification services
│   └── utils/             # Validators, waiting time, date & CSV helpers
├── tests/                 # Automated unit tests
├── firestore.rules        # Production Firestore security rules
├── firestore.indexes.json # Composite Firestore indexes
└── .env.example           # Environment variable template
```

---

## Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/smartq-campus.git
cd smartq-campus
npm install
```

### 2. Configure Firebase
1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create **Firestore Database** in production mode, then paste the contents of `firestore.rules` into the **Rules** tab and click **Publish**.
4. Copy `.env.example` to `.env` and fill in your Firebase Web App config keys:
   ```bash
   cp .env.example .env
   ```
5. Follow [docs/FIRST_ADMIN_SETUP.md](docs/FIRST_ADMIN_SETUP.md) to promote your first Administrator account.

### 3. Run Locally
```bash
npm run dev
```

### 4. Run Tests & Production Build
```bash
npm test
npm run lint
npm run build
```

---

## Screenshots
*(Add screenshots of Login, Student Dashboard, Staff Console, and Admin Panel here after deployment.)*

---

## Deployment (Vercel)
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add all `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
4. Deploy and add your Vercel domain to **Firebase Console → Authentication → Settings → Authorized domains**.
