# SmartQ Campus — Testing & Verification Report

## 1. Automated Verification Results
| Check | Command | Result |
|---|---|---|
| Unit Tests (7 cases) | `npm test` | Passed (7/7 passed, 0 failed) |
| Linter | `npm run lint` | Passed (0 errors, 3 non-blocking React compiler warnings) |
| Production Build | `npm run build` | Passed (`dist/` generated cleanly in 1.13s) |
| Preview Server Startup | `vite preview --port 4173` | Started (`http://127.0.0.1:4173/`); loopback HTTP probe blocked by sandbox |

---

## 2. 18-Scenario Test Matrix
| # | Scenario | Implementation / Safeguard | Status |
|---|---|---|---|
| 1 | Student registration | `registerStudentAccount` + `validateStudentRegistration` | Unit-tested & code-verified; ready for live Firebase test |
| 2 | Student login | `loginAccount` + `browserLocalPersistence` | Code-verified; ready for live Firebase test |
| 3 | Invalid login | `getFriendlyAuthError` unit-tested | Unit-tested & code-verified |
| 4 | Forgot password | `sendResetPasswordEmail` + `ForgotPasswordPage` | Code-verified; ready for live Firebase test |
| 5 | Student joining a queue | `JoinQueueModal` + `joinQueueTransaction` | Code-verified; ready for live Firebase test |
| 6 | Duplicate queue joining prevention | UI guard + Firestore `tokens` query before transaction | Code-verified; ready for live Firebase test |
| 7 | Unique token generation | Deterministic ID `{queueId}_{dateKey}_{tokenNumber}` in `runTransaction` | Code-verified; ready for live Firebase test |
| 8 | Live queue position update | `subscribeToQueueTokensToday` (`onSnapshot`) in `ActiveTokenCard` | Code-verified; ready for live Firebase test |
| 9 | Staff calling the next token | `callNextTokenTransaction` (FCFS `sequenceNumber`) | Code-verified; ready for live Firebase test |
| 10 | Marking token completed | `completeTokenTransaction` + `dailyStatistics` increment | Code-verified; ready for live Firebase test |
| 11 | Skipping a token | `skipTokenTransaction` + `recallStudentTransaction` | Code-verified; ready for live Firebase test |
| 12 | Student cancellation | `cancelStudentToken` + `ConfirmModal` + Firestore rule | Code-verified; ready for live Firebase test |
| 13 | Admin creating departments | `AdminDepartments` + `safeDeleteDepartment` | Code-verified; ready for live Firebase test |
| 14 | Admin creating staff | `createStaffAccount` via secondary Firebase App | Code-verified; ready for live Firebase test |
| 15 | Unauthorized dashboard access | `ProtectedRoute` + `UnauthorizedPage` | Code-verified |
| 16 | Firestore security rules | `firestore.rules` (role escalation blocked, counter-scoped staff) | Rules written & audited; publish in Firebase Console |
| 17 | Mobile responsiveness | Responsive Tailwind grid + mobile drawer in `DashboardLayout` | Verified in layout & CSS build |
| 18 | Multiple students joining simultaneously | Atomic Firestore `runTransaction` on `queues/{queueId}` | Code-verified; ready for live Firebase test |
