# SmartQ Campus — Firebase & First-Admin Setup Guide

This guide walks you through connecting SmartQ Campus to your own Firebase project and securely creating your first Administrator account.

---

## Step 1: Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **Create a project** (or **Add project**).
3. Enter project name: `smartq-campus` and click **Continue**.
4. You can disable Google Analytics (optional) and click **Create project**.

---

## Step 2: Enable Email/Password Authentication
1. In the left sidebar, click **Build → Authentication**.
2. Click **Get started**.
3. Under **Sign-in providers**, click **Email/Password**.
4. Toggle **Enable** ON (leave "Email link (passwordless)" OFF) and click **Save**.

---

## Step 3: Create Cloud Firestore Database
1. In the left sidebar, click **Build → Firestore Database**.
2. Click **Create database**.
3. Choose **Start in production mode** (we will paste our `firestore.rules` next) and click **Next**.
4. Select the region closest to you (e.g., `asia-south1 (Mumbai)` for India) and click **Enable**.

---

## Step 4: Publish Security Rules
1. Inside **Firestore Database**, open the **Rules** tab at the top.
2. Open the file `firestore.rules` from your project folder, copy its entire content, and paste it into the Firebase Rules editor.
3. Click **Publish**.

---

## Step 5: Get Web App Keys & Create `.env`
1. Click the **Gear icon (Project Settings)** at the top-left next to *Project Overview*.
2. Scroll down to **Your apps** and click the Web icon (`</>`).
3. Enter nickname `smartq-campus-web` and click **Register app**.
4. Copy the `firebaseConfig` values.
5. In your project root (`c:\Users\mayan\Desktop\smartq-campus`), create a file named `.env` (copy `.env.example`) and fill in your values:

```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> **Security Note:** Never commit `.env` to GitHub. It is already listed in `.gitignore`.

---

## Step 6: Secure First-Admin Setup Procedure
For security, no user can make themselves an Admin from the website. To create the **first Admin**:

1. Start the app (`npm run dev`) and open `/register`.
2. Register your own account using the Student Registration form (e.g., `admin@college.edu`).
3. Open **Firebase Console → Build → Firestore Database → Data**.
4. Open the `users` collection and click on your newly created user document.
5. Find the `role` field, click the **pencil (Edit)** icon, change `"student"` to `"admin"`, and click **Update**.
6. Refresh the SmartQ Campus web app — you will now be redirected automatically to the **Admin Panel** (`/admin`).
7. From inside the Admin Panel, you can now safely create Staff accounts and manage the campus!
