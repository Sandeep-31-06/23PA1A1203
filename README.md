# Campus Operations & Notification Platform

A production-grade Node.js + Express + TypeScript backend suite consisting of two key operations microservices designed following Clean Architecture and SOLID principles:

1. **Vehicle Maintenance Scheduler**: Employs a Dynamic Programming 0/1 Knapsack algorithm to optimize depot maintenance schedules based on mechanic resource availability.
2. **Campus Priority Notifications**: Fetches student announcements from a protected API, computes dynamic priority score bands, and uses a custom Min-Heap Priority Queue to filter the Top N items.

---

## 📂 Project Structure

```
23pa1a1203/
├── backend/
│   ├── src/
│   │   ├── config/              # Shared Axios and Env configurations
│   │   ├── middleware/          # Error handling & Winston logs middleware
│   │   ├── auth/                # OAuth credential and access token handlers
│   │   ├── controllers/         # Express controllers for Scheduler
│   │   ├── routes/              # Express routes for Scheduler
│   │   ├── services/            # Main scheduler Knapsack service
│   │   ├── repository/          # Remote APIs Axios repositories
│   │   ├── utils/               # Dynamic Programming Knapsack implementation
│   │   ├── notification/        # Modular Campus Notification microservice
│   │   │   ├── controller/      # Parses, validates limits, and manages responses
│   │   │   ├── service/         # Drives data fetch, scoring, and Min-Heap sorting
│   │   │   ├── route/           # Router endpoints
│   │   │   ├── priority/        # Priority weight and baseline-recency scorer
│   │   │   ├── utils/           # Generic Min-Heap utility
│   │   │   └── types/           # Strict type contracts
│   │   ├── app.ts               # Configures express components
│   │   ├── server.ts            # Initializes app listener
│   │   └── logger.ts            # Local fallback Winston logger file config
│   ├── logs/                    # Audit logs (combined.log, error.log)
│   ├── package.json             # Backend dependencies
│   ├── tsconfig.json            # TypeScript configuration
│   └── postman_collection.json  # Reusable request suite
├── package.json                 # Root script delegator configuration
└── README.md                    # Main repository developer manual
```

---

## ⚙️ Prerequisites & Setup

### Prerequisites
* **Node.js** (v18.x or above)
* **npm** (v9.x or above)

### Installation
1. Clone the repository and navigate to the project directory:
   ```bash
   cd 23pa1a1203
   ```
2. Install all dependencies inside the backend workspace:
   ```bash
   npm run install-all
   ```

### Running the App
* **Development Mode** (Auto-reloads on file edits):
   ```bash
   npm run dev
   ```
* **Build & Start Production Build**:
   ```bash
   npm run build
   npm start
   ```

---

## ⚡ API Endpoint Documentation

| Endpoint | Method | Query Parameters | Description |
| :--- | :--- | :--- | :--- |
| `/health` | `GET` | None | Verifies server health status. |
| `/api/schedule` | `GET` | None | Triggers Knapsack optimization to select the best depot schedule. |
| `/api/priority-notifications` | `GET` | `limit` (Optional, Default: 10) | Extracts the Top N prioritized campus notifications. |

---

### Sample Responses

#### 1. System Health Check (`GET /health`)
```json
{
  "status": "OK",
  "timestamp": "2026-06-25T10:00:54.336Z"
}
```

#### 2. Scheduler Solver (`GET /api/schedule`)
```json
{
  "depotID": 3,
  "selectedVehicles": [102, 104, 105, 106],
  "totalHours": 20,
  "totalImpact": 80
}
```

#### 3. Priority Notifications (`GET /api/priority-notifications?limit=3`)
```json
{
  "count": 3,
  "notifications": [
    {
      "id": "n4",
      "type": "Placement",
      "message": "Microsoft campus placement interview list released.",
      "timestamp": "2026-06-25T12:00:00.000Z",
      "priorityScore": 7212,
      "reason": "Type: Placement (Weight: 3 * 1000 = 3000) + Recency: 4212 hours since baseline"
    },
    {
      "id": "n1",
      "type": "Placement",
      "message": "Google off-campus recruitment drive is open for batch 2026.",
      "timestamp": "2026-06-25T10:00:00.000Z",
      "priorityScore": 7210,
      "reason": "Type: Placement (Weight: 3 * 1000 = 3000) + Recency: 4210 hours since baseline"
    },
    {
      "id": "n10",
      "type": "Placement",
      "message": "Netflix recruiting for Frontend Intern roles.",
      "timestamp": "2026-06-25T01:00:00.000Z",
      "priorityScore": 7201,
      "reason": "Type: Placement (Weight: 3 * 1000 = 3000) + Recency: 4201 hours since baseline"
    }
  ]
}
```

---

## 🧮 Core Algorithms & Complexity Logs

### 1. Dynamic Programming 0/1 Knapsack (Scheduler)
To match tasks to depot hours limits:
* **Algorithm**: Standard Bottom-Up Tabulation ($O(N \times \text{Capacity})$ time and space).
* **Objective**: Maximize total task impact without exceeding the depot's mechanic hours limit.
* **Tie-Breaker Rules**: In case of identical total impact:
  1. Prefer the depot with fewer hours used (greater efficiency).
  2. If still tied, prefer the lower Depot ID.

### 2. Min-Heap Priority Queue (Top-N Notifications)
To dynamically retrieve the Top $K$ highest priority items:
* **Priority Score Formula**:
  $$\text{Priority Score} = (\text{Type Weight} \times 1000) + \text{Recency Score}$$
  * *Type Weights*: `Placement = 3`, `Result = 2`, `Event = 1`
  * *Recency Score*: Hours elapsed from `2026-01-01T00:00:00.000Z` baseline.
* **Heap Optimization**: Instead of sorting the entire collection ($O(N \log N)$), we maintain a Min-Heap of size $K$. Inserting each element takes $O(\log K)$, giving a final time complexity of $O(N \log K)$ and space complexity of $O(K)$.

---

## 🛡️ Scaling & Caching Design Guidelines

* **Redis Caching**: Caches unread counts (`student:id:unread_count`) and the first page of active notification queries.
* **Read/Write Split**: PostgreSQL write transactions route to the Primary node, while reads route to Read Replicas.
* **Outbox Pattern**: Avoids transactional inconsistencies by writing outbound email/notification events to a database Outbox table in the same transaction, then publishing asynchronously to RabbitMQ/Kafka brokers.
* **PgBouncer Pooling**: Employs transaction-level connection pooling to minimize TCP connection setup overhead.
* **Winston Auditing File Logs**: Reuses custom Winston logging which writes events to file logs ([combined.log](file:///c:/Users/sande/OneDrive/Desktop/23pa1a1203/backend/logs/combined.log)) instead of `console.log`.
