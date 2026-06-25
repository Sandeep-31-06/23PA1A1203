# Vehicle Maintenance Scheduler Microservice

A production-quality Node.js + Express + TypeScript backend application designed following Clean Architecture and SOLID principles. It solves a classic 0/1 Knapsack optimization problem to schedule maintenance tasks for depots based on mechanic resource availability.

---

## Folder Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── env.config.ts         # Strictly validates and loads environment variables
│   │   ├── axios.config.ts       # Shared public/protected Axios HTTP client instances
│   │   └── constants.ts          # Defines logging enums, status levels, endpoints
│   ├── middleware/
│   │   ├── error.middleware.ts   # Formats and registers 401, 404, 500, Validation, Axios errors
│   │   └── logging.middleware.ts # Standard request/response logger calling POST /logs
│   ├── logger.ts                 # Winston logger that formats logs & posts to POST /logs
│   ├── auth/
│   │   ├── auth.service.ts       # Handles auth connection, automatic refreshes, and state
│   │   └── auth.types.ts         # Typings for credentials and tokens
│   ├── controllers/
│   │   └── schedule.controller.ts# Endpoint controller for GET /schedule
│   ├── routes/
│   │   └── schedule.routes.ts    # Binds routes to express application
│   ├── services/
│   │   └── scheduler.service.ts  # Runs Knapsack across all depots to locate optimal assignment
│   ├── repository/
│   │   └── vehicle-data.repository.ts # Abstract interface and Axios data source mapper
│   ├── utils/
│   │   └── knapsack.ts           # DP 0/1 Knapsack algorithm implementation O(N * capacity)
│   ├── types/
│   │   └── index.ts              # Global typescript declarations
│   ├── app.ts                    # Configures express components
│   └── server.ts                 # Initializes app listener
├── logs/                         # Local fallback log files directory
├── .env                          # Local environment secrets configuration
├── .env.example                  # Template configuration file
├── tsconfig.json                 # TypeScript compiler setup
├── eslint.config.mjs             # Lint configurations
├── .prettierrc                   # Prettier formatting specifications
├── postman_collection.json       # Configured Postman test cases
└── notification_system_design.md # Stages 1-3 Notification System Design document
```

---

## Project Setup & Installation

### Prerequisites
- Node.js (v18.x or above)
- npm (v9.x or above)

### Installation
1. Clone the repository and navigate into the `backend/` directory:
   ```bash
   cd backend
   ```

2. Install all dependencies:
   ```bash
   npm install
   ```

---

## Environment Variables

Create a `.env` file in the root of the `backend/` directory by copying `.env.example`:
```bash
cp .env.example .env
```

Define the following environment variables:
| Name | Description | Example Value |
| :--- | :--- | :--- |
| `PORT` | Local Express server port | `3000` |
| `NODE_ENV` | Environment environment mode | `development` / `production` |
| `API_BASE_URL` | Base endpoint URL for the external evaluation APIs | `https://evaluation-api.example.com` |
| `CLIENT_ID` | OAuth Client ID | `your_client_id` |
| `CLIENT_SECRET`| OAuth Client Secret | `your_client_secret` |
| `ACCESS_CODE` | OAuth Access Code | `your_access_code` |
| `EMAIL` | Registration Email | `student@domain.com` |
| `NAME` | Student Name | `John Doe` |
| `ROLL_NUMBER` | Roll Number Identifier | `23PA1A1203` |

---

## Running the Project

### Development Mode
Runs the project using `ts-node-dev` which watches for source code changes and restarts automatically:
```bash
npm run dev
```

### Production Build & Launch
Compile TypeScript to JavaScript and run the optimized build:
```bash
npm run build
npm start
```

### Code Quality (Linting & Formatting)
- Check and fix code styles using Prettier:
  ```bash
  npm run format
  ```
- Run ESLint to check for syntactic patterns and errors:
  ```bash
  npm run lint
  ```

---

## API Documentation

### GET /api/schedule
Evaluates all available depots, pulls current vehicle maintenance tasks, runs the 0/1 Knapsack optimization algorithm ($O(N \times \text{capacity})$), and outputs the optimal schedule result.

- **Request URL**: `http://localhost:3000/api/schedule`
- **Method**: `GET`
- **Headers**: None required for the client (the microservice automatically logs in and forwards credentials behind the scenes).
- **Successful Response (200 OK)**:
  ```json
  {
    "depotID": 1,
    "selectedVehicles": [101, 105, 109],
    "totalHours": 58,
    "totalImpact": 94
  }
  ```
- **Error Response (e.g. 502 Bad Gateway / 401 Unauthorized)**:
  ```json
  {
    "status": "error",
    "statusCode": 502,
    "message": "External service API error: Request failed with status code 401",
    "details": {
      "url": "https://api-eval-vehicle.mock.com/depots",
      "method": "GET",
      "responseBody": {
        "message": "Unauthorized token."
      }
    }
  }
  ```

---

## Campus Notification Microservice

A highly optimized notification dispatch and prioritizing microservice implemented using Clean Architecture and SOLID principles. It processes lists of campus announcements and calculates dynamic priority scores using a custom Min-Heap Priority Queue.

### Folder Structure
```
backend/src/notification/
├── controller/
│   └── notification.controller.ts # Validates request parameters and manages responses
├── service/
│   └── notification.service.ts    # Drives data retrieval and maintains Min-Heap limits
├── route/
│   └── notification.routes.ts     # Mounts HTTP endpoints
├── priority/
│   └── priority-calculator.ts     # Core priority and recency scoring logic
├── utils/
│   └── min-heap.ts                # Generic heap array implementation
└── types/
    └── index.ts                   # Types and interfaces for notifications
```

---

### Priority Scoring Algorithm

Each notification receives a priority score computed dynamically:
$$\text{Priority Score} = (\text{Type Weight} \times 1000) + \text{Recency Score}$$

#### 1. Type Weights
* **Placement**: 3
* **Result**: 2
* **Event**: 1
* **Default/Other**: 0

#### 2. Recency Score
Calculated as the number of hours elapsed from a fixed baseline of `2026-01-01T00:00:00.000Z` to the notification's creation timestamp. Newer notifications yield higher values.

#### 3. Why this formula?
Multiplying the weight by `1000` segments notifications into distinct category bands:
* Placement notices: 3000+ score band
* Result alerts: 2000+ score band
* Campus events: 1000+ score band

The recency score acts as a micro-adjuster and tie-breaker inside each band. For example, a placement notice from today will score higher than one from yesterday. However, if a placement notice is extremely old (e.g. older than 41 days), its score might fall below a brand-new exam result, mirroring real-world priorities.

---

### Top N Optimization (Min-Heap)

When extracting the Top $K$ elements from an array of size $N$:
* **Standard Sorting**: Sorting the array and taking the first $K$ elements takes $O(N \log N)$ time and $O(N)$ memory.
* **Min-Heap Approach**:
  1. We initialize a Min-Heap of capacity $K$.
  2. For each of the $N$ items, we insert it into the heap if the heap isn't full.
  3. If the heap is full, we compare the item with the root (minimum element). If it's greater, we extract the minimum element and insert the new item. Otherwise, we ignore it.
  4. Time Complexity: $O(N \log K)$.
  5. Space Complexity: $O(K)$.

Since $K \ll N$ (typically $K = 10$), the Min-Heap is significantly faster and uses minimal memory.

---

### API Documentation

#### GET /api/priority-notifications
Fetches notifications from the protected API and returns the Top N prioritized notifications.

* **Request URL**: `http://localhost:3000/api/priority-notifications`
* **Method**: `GET`
* **Query Parameters**:
  * `limit` (optional): The maximum number of notifications to return. Defaults to `10`. Must be a positive integer.
* **Successful Response (200 OK)**:
  ```json
  {
    "count": 3,
    "notifications": [
      {
        "id": "n4",
        "type": "Placement",
        "message": "Microsoft campus placement interview list released.",
        "timestamp": "2026-06-25T12:00:00.000Z"
      },
      {
        "id": "n1",
        "type": "Placement",
        "message": "Google off-campus recruitment drive is open for batch 2026.",
        "timestamp": "2026-06-25T10:00:00.000Z"
      },
      {
        "id": "n8",
        "type": "Result",
        "message": "Midterm 2 marks for Data Structures are out.",
        "timestamp": "2026-06-25T11:00:00.000Z"
      }
    ]
  }
  ```
* **Validation Error Response (400 Bad Request)**:
  ```json
  {
    "status": "error",
    "statusCode": 400,
    "message": "Validation Error: \"limit\" query parameter must be a positive integer."
  }
  ```

