# SmartQ Campus — Project Explanation & Viva Q&A

## Final-Year Project Explanation (2-Minute Summary)
**SmartQ Campus** is a cloud-based Digital Queue and Verification Management System built with **React, Vite, Tailwind CSS, Firebase Authentication, and Cloud Firestore**. It solves physical overcrowding at college administrative counters (examination forms, scholarships, document verification) by replacing paper slips with real-time digital tokens, QR code check-ins, automated waiting-time estimation, and role-based dashboards for Students, Staff, and Administrators.

---

## Important Viva Questions & Answers

1. **Q: Why did you choose Cloud Firestore instead of a traditional REST API + SQL database?**  
   **A:** Queue status changes every few seconds. Firestore's `onSnapshot` listeners push live updates automatically over WebSockets without manual polling or page refreshes, and `runTransaction` guarantees atomic token numbering.

2. **Q: How do you prevent two students from getting the same token number if they click Join at the exact same millisecond?**  
   **A:** Token generation runs inside a Firestore `runTransaction` that reads and increments `lastTokenNumber` atomically and writes the token to a deterministic document ID (`{queueId}_{dateKey}_{tokenNumber}`).

3. **Q: How do you prevent two staff members from calling the same student or overlapping?**  
   **A:** `callNextTokenTransaction` uses a Firestore transaction that verifies `token.status === 'waiting'` and `queue.currentTokenId == null` before transitioning the token to `'serving'`.

4. **Q: How do you enforce unique Roll Numbers in a NoSQL database?**  
   **A:** We maintain a `rollNumbers/{ROLL_NUMBER}` registry collection. During student registration, a Firestore transaction checks if the roll number document exists; if it does, registration aborts and cleans up the Auth account.

5. **Q: How is role-based security enforced so a student cannot make themselves an Admin?**  
   **A:** Two layers: (1) React `ProtectedRoute` restricts UI routes by role, and (2) `firestore.rules` blocks any client from creating a user with `role != 'student'` or modifying their own `role` field. Only an existing Admin (or Firebase Console for the first Admin) can assign `'staff'` or `'admin'` roles.

6. **Q: How does the daily token reset work without losing historical data?**  
   **A:** Each queue stores a `dateKey` (`YYYY-MM-DD`). When a new day starts, the sequence resets to `001` for today's `dateKey`, while previous days' tokens remain untouched in `tokens` for weekly/monthly reports.

7. **Q: How do you create Staff accounts from the Admin Panel without logging out the Admin?**  
   **A:** We initialize a temporary secondary Firebase App instance (`staff-creator-*`), create the staff Auth user on that secondary instance, write the `users/{uid}` document using the Admin's Firestore session, and immediately delete the secondary app.

8. **Q: How is Estimated Waiting Time calculated?**  
   **A:** `Students Ahead × Average Service Time`. If at least 3 tokens have been completed in that queue today, we use the observed average service duration; otherwise, we fall back to the counter's admin-configured default.

9. **Q: What happens if a user blocks Browser Notifications?**  
   **A:** The app checks `Notification.permission`. If denied or unsupported, it never fakes delivery and continues showing real-time in-app toast alerts and the Notification Drawer.

10. **Q: Why is `vercel.json` needed for React Router on Vercel?**  
    **A:** Single-Page Applications handle routing client-side. Without rewriting all routes to `/index.html`, refreshing `/student` or `/queue?dept=...` directly on the server would return a 404.
