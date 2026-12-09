# SmartQ Campus — Architecture, Workflow & Database Schema

## 1. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client ["Frontend (React + Vite + Tailwind CSS)"]
        UI["Role Portals: Student / Staff / Admin"]
        Router["React Router + ProtectedRoute"]
        Ctx["AuthContext & NotificationContext"]
        Svc["Service Layer (auth, queue, staff, admin, notification)"]
    end

    subgraph Firebase ["Firebase Backend"]
        Auth["Firebase Authentication (Email/Password)"]
        DB["Cloud Firestore (Real-time NoSQL)"]
        Rules["Firestore Security Rules"]
    end

    UI --> Router --> Ctx --> Svc
    Svc --> Auth
    Svc --> DB
    Rules --> DB
```

---

## 2. End-to-End Queue Workflow Diagram

```mermaid
sequenceDiagram
    participant S as Student
    participant App as SmartQ Web App
    participant DB as Cloud Firestore
    participant St as Staff Console

    S->>App: Scan QR Code / Click JOIN QUEUE
    App->>DB: runTransaction (check duplicate, increment queue, create token)
    DB-->>App: Token A001 (Waiting)
    App-->>S: Live Position & Estimated Wait Time

    St->>App: Click CALL NEXT
    App->>DB: runTransaction (A001 -> serving, update currentTokenNumber, add notification)
    DB-->>S: Real-time onSnapshot update + Toast/Browser Alert

    St->>App: Click MARK AS COMPLETED
    App->>DB: runTransaction (A001 -> completed, increment dailyStatistics)
    DB-->>S: Completion Notification + History Updated
```

---

## 3. Firestore Database Schema

### `users/{uid}`
- `uid` (string): Firebase Auth UID
- `fullName` (string)
- `rollNumber` (string, uppercase, unique for students)
- `email` (string)
- `department` (string)
- `phone` (string)
- `role` (`"student" | "staff" | "admin"`)
- `assignedDepartmentId`, `assignedDepartmentName`, `assignedCounterId`, `assignedCounterName` (for staff)
- `isActive` (boolean)
- `createdAt` (timestamp)

### `rollNumbers/{ROLL_NUMBER}`
- `uid` (string): Owner UID (prevents duplicate roll numbers atomically)
- `createdAt` (timestamp)

### `departments/{deptId}`
- `name`, `code`, `prefix`, `description`, `isActive`, `createdAt`

### `counters/{counterId}`
- `name`, `counterNumber`, `departmentId`, `departmentName`, `serviceType`, `avgServiceTimeMinutes`, `isActive`, `createdAt`

### `queues/{queueId}`
- `departmentId`, `departmentName`, `counterId`, `counterName`, `serviceName`, `prefix`
- `dateKey` (`YYYY-MM-DD`)
- `status` (`"open" | "paused" | "closed"`)
- `lastTokenNumber` (number), `currentTokenNumber` (string|null), `currentTokenId` (string|null)
- `avgServiceTimeMinutes` (number)

### `tokens/{queueId}_{dateKey}_{tokenNumber}`
- `tokenNumber` (e.g., `"A001"`), `sequenceNumber` (number), `dateKey` (`YYYY-MM-DD`)
- `queueId`, `departmentId`, `departmentName`, `counterId`, `counterName`, `serviceName`
- `studentId`, `studentName`, `studentRollNumber`
- `status` (`"waiting" | "serving" | "completed" | "skipped" | "cancelled"`)
- `createdAt`, `calledAt`, `completedAt`, `cancelledAt`

### `notifications/{notificationId}`
- `userId`, `tokenId`, `title`, `message`, `type`, `isRead`, `createdAt`

### `dailyStatistics/{YYYY-MM-DD}`
- `dateKey`, `totalTokens`, `completedTokens`, `skippedTokens`, `updatedAt`
