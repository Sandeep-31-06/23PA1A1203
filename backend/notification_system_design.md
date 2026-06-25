# Notification System Design Document

This document outlines a production-grade, highly scalable Notification System designed to support millions of students, real-time message delivery, and microsecond-level query latencies.

---

## STAGE 1: REST API & WebSocket Design

### 1. REST API Design

To provide a consistent client integration, all API endpoints follow RESTful standards, return JSON payloads, and use standard HTTP headers.

#### Global Headers
- **Request Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <JWT_TOKEN>` (contains authenticated student claims, such as `student_id`)
- **Response Headers**:
  - `Content-Type: application/json`
  - `X-RateLimit-Limit: 1000` (max requests per window)
  - `X-RateLimit-Remaining: 999`
  - `X-RateLimit-Reset: 1719320000` (epoch timestamp)

---

#### A. GET /notifications
Retrieves a paginated list of notifications for the authenticated student.

- **Request Query Parameters**:
  - `limit`: `integer` (Default: 20, Max: 100) - Number of items to retrieve.
  - `cursor`: `string` (Optional) - Encoded cursor token for pagination.
  - `is_read`: `boolean` (Optional) - Filter by read status.
- **Status Codes**:
  - `200 OK`: Successful retrieval.
  - `401 Unauthorized`: Token is missing or invalid.
  - `400 Bad Request`: Invalid parameters (e.g., limit is negative).
- **Response Payload**:
```json
{
  "status": "success",
  "data": {
    "notifications": [
      {
        "id": "8a3b5c7d-9e0f-4a1b-bc2d-3e4f5a6b7c8d",
        "student_id": "STU102938",
        "type": "ACADEMIC_ALERT",
        "message": "Your grades for Midterm 2 are now published.",
        "is_read": false,
        "created_at": "2026-06-25T08:00:00.000Z"
      },
      {
        "id": "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
        "student_id": "STU102938",
        "type": "MAINTENANCE",
        "message": "The student portal will undergo maintenance tonight at 23:00 UTC.",
        "is_read": true,
        "created_at": "2026-06-24T18:30:00.000Z"
      }
    ],
    "pagination": {
      "next_cursor": "eyJjcmVhdGVkX2F0IjoiMjAyNi0wNi0yNFQxODozMDowMC4wMDBaIiwiaWQiOiIxYTJiM2M0ZC01ZTZmLTdhOGItOWMwZC0xZTJmM2E0YjVjNmQifQ==",
      "has_more": true
    }
  }
}
```

---

#### B. POST /notifications
Sends/creates a new notification. Administered by system users or other microservices.

- **Status Codes**:
  - `201 Created`: Successful creation.
  - `400 Bad Request`: Validation failure.
  - `401 Unauthorized`: Invalid authorization.
  - `403 Forbidden`: Insufficient scopes (e.g., regular student trying to post).
- **Request Payload**:
```json
{
  "student_id": "STU102938",
  "type": "TUITION_ALERT",
  "message": "Semester tuition fees are due on July 5th, 2026."
}
```
- **Response Payload**:
```json
{
  "status": "success",
  "data": {
    "notification": {
      "id": "9f8e7d6c-5b4a-3f2e-1d0c-9b8a7f6e5d4c",
      "student_id": "STU102938",
      "type": "TUITION_ALERT",
      "message": "Semester tuition fees are due on July 5th, 2026.",
      "is_read": false,
      "created_at": "2026-06-25T08:44:00.000Z"
    }
  }
}
```

---

#### C. PATCH /notifications/:id/read
Marks a specific notification as read.

- **Status Codes**:
  - `200 OK`: Status updated successfully.
  - `401 Unauthorized`: Invalid authorization.
  - `404 Not Found`: Notification ID does not exist or does not belong to the user.
- **Request Payload**: (Empty)
- **Response Payload**:
```json
{
  "status": "success",
  "message": "Notification marked as read.",
  "data": {
    "id": "8a3b5c7d-9e0f-4a1b-bc2d-3e4f5a6b7c8d",
    "is_read": true
  }
}
```

---

#### D. DELETE /notifications/:id
Soft-deletes or permanently purges a specific notification.

- **Status Codes**:
  - `200 OK`: Deleted successfully.
  - `401 Unauthorized`: Invalid authorization.
  - `404 Not Found`: Notification ID does not exist.
- **Request Payload**: (Empty)
- **Response Payload**:
```json
{
  "status": "success",
  "message": "Notification successfully deleted."
}
```

---

#### E. GET /notifications/unread-count
Fast check for the number of unread notifications. Used for rendering a badge counter.

- **Status Codes**:
  - `200 OK`: Successful retrieval.
  - `401 Unauthorized`: Invalid authorization.
- **Response Payload**:
```json
{
  "status": "success",
  "data": {
    "unread_count": 5
  }
}
```

---

### 2. WebSocket Design for Realtime Notifications

For real-time delivery, WebSocket connections are established directly between the client (web/mobile) and a WebSocket gateway service.

#### A. Connection Establishment & Authentication
1. **Handshake**: The client initiates an HTTP GET request with upgrade headers:
   - `Upgrade: websocket`
   - `Connection: Upgrade`
   - `Sec-WebSocket-Protocol: graphql-ws, token`
2. **Auth Token passing**: WebSockets do not support custom headers in native browser APIs. Therefore, client authentication occurs either via:
   - Passing JWT via Query Parameter: `ws://api.example.com/notifications/ws?token=JWT_VALUE` (highly monitored, short-lived tokens only).
   - Sending an authentication payload message immediately after connection establishment (Recommended).

#### B. Connection Protocol Messages
```mermaid
sequenceDiagram
    participant Client
    participant WSGateway as WS Gateway
    participant Redis as Redis Pub/Sub
    
    Client->>WSGateway: TCP Handshake / HTTP Upgrade
    WSGateway->>Client: 101 Switching Protocols
    Note over Client,WSGateway: Connection Established
    Client->>WSGateway: {"type": "auth", "token": "<JWT>"}
    WSGateway->>WSGateway: Validate JWT & extract studentId
    WSGateway-->>Client: {"type": "auth_ok"}
    WSGateway->>Redis: Subscribe to channel: "student_STU102938"
    
    Note over WSGateway,Redis: Active Subscription
    
    Note over Redis: System generates alert for STU102938
    Redis->>WSGateway: Publish payload to channel
    WSGateway->>Client: Frame: {"type": "notification", "payload": {...}}
    Client->>WSGateway: Frame: {"type": "ack", "id": "msg_id"}
```

#### C. Message Payload Examples
- **Client Auth Message**:
  ```json
  { "type": "auth", "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
  { "type": "heartbeat" }
  ```
- **Server Push Message**:
  ```json
  {
    "type": "notification",
    "payload": {
      "id": "e4f5a6b7-8c9d-0e1f-2a3b-4c5d6e7f8a9b",
      "type": "URGENT",
      "message": "Your exam room has been shifted to Block C Room 302.",
      "created_at": "2026-06-25T08:50:00.000Z"
    }
  }
  ```

---

## STAGE 2: Database Schema & Scaling in PostgreSQL

We select **PostgreSQL** due to its acid compliance, rich support for indexing types, and partitioning features.

### 1. Database Schema
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id VARCHAR(50) NOT NULL,
    type VARCHAR(30) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 2. SQL Queries

- **Insert Notification**:
  ```sql
  INSERT INTO notifications (student_id, type, message, is_read, created_at)
  VALUES ('STU102938', 'ACADEMIC', 'Your report card is ready.', FALSE, NOW())
  RETURNING id, student_id, type, message, is_read, created_at;
  ```

- **Fetch Unread Notifications**:
  ```sql
  SELECT id, type, message, is_read, created_at
  FROM notifications
  WHERE student_id = 'STU102938' AND is_read = FALSE
  ORDER BY created_at DESC;
  ```

- **Mark Notification as Read**:
  ```sql
  UPDATE notifications
  SET is_read = TRUE
  WHERE id = '8a3b5c7d-9e0f-4a1b-bc2d-3e4f5a6b7c8d' AND student_id = 'STU102938'
  RETURNING id, is_read;
  ```

- **Delete Notification**:
  ```sql
  DELETE FROM notifications
  WHERE id = '8a3b5c7d-9e0f-4a1b-bc2d-3e4f5a6b7c8d' AND student_id = 'STU102938';
  ```

---

### 3. Scaling & Optimization Concepts

#### A. Indexes
- To speed up query performance, we create indexes. Without them, PostgreSQL performs an $O(N)$ sequential table scan.
- For finding unread notifications: we need an index covering `student_id` and `is_read`. A partial index is extremely efficient:
  ```sql
  CREATE INDEX idx_notifications_unread_partial 
  ON notifications (student_id, created_at DESC) 
  WHERE is_read = FALSE;
  ```

#### B. Partitioning
- Since notifications accumulate rapidly, the table size will degrade memory buffer hit ratios.
- **Strategy**: Range Partitioning by `created_at` (e.g., monthly partitions).
  - Older monthly partitions (e.g., older than 3 months) can be detached and archived into cold storage, keeping active tables small.
  - PostgreSQL routes queries only to partitions matching the date filter, bypassing gigabytes of irrelevant records (partition pruning).

#### C. Pagination
- Avoid `OFFSET / LIMIT` pagination. As the offset increases, PostgreSQL must scan and discard $N$ rows, giving $O(N)$ query cost.
- **Strategy**: Use **Cursor Pagination** using values (`created_at`, `id`).

#### D. Caching
- **Badge Counts**: Store the count of unread notifications in **Redis** (e.g., Key: `student:STU102938:unread_count`).
  - Read: fetch count from Redis.
  - Write: Increment count on new notification, decrement when marked read.
- **Active Logs**: Cache the first page of active notifications in Redis lists.

#### E. Scaling
- **Write-Heavy Scaling**: Use a Queue (e.g., RabbitMQ or Kafka) to buffer writes. Instead of inserting synchronously, the application posts to Kafka, and a worker pool inserts them in batches.
- **Read-Heavy Scaling**: Deploy read replicas. Route read queries (`GET /notifications`) to replicas, while routing writes (`POST`, `PATCH`, `DELETE`) to the primary master database.

---

## STAGE 3: Query Optimization

### 1. Slow Query Analysis
Consider the query:
```sql
SELECT *
FROM notifications
WHERE studentID=?
  AND isRead=false
ORDER BY createdAt DESC;
```

**Why it is slow:**
1. **Lack of Index (Sequential Scan)**: If no index is present, the database is forced to scan every single row on disk ($O(N)$ complexity) to filter records matching `studentID` and `isRead`.
2. **Sort Overhead**: The query sorts the matching rows by `createdAt DESC`. When matching records are large, PostgreSQL executes an expensive in-memory sort or spills to disk (External Merge Sort), causing $O(M \log M)$ execution times (where $M$ is the number of matching records).
3. **Implicit Conversion or DataType mismatch**: If the column data types in the WHERE clause do not match the parameters, indices might be bypassed.
4. **Column Bloat (`SELECT *`)**: Retrieving columns that aren't used wastes network bandwidth and memory buffers.

---

### 2. Composite Indexes

To optimize this query, we create a composite index. The order of columns in the composite index matters and must follow the rule: **Equality columns first, then Range/Sort columns.**

```sql
CREATE INDEX idx_notifications_stu_unread_created 
ON notifications (student_id, is_read, created_at DESC);
```

#### Why this index optimizes the query:
1. **Index Scan**: PostgreSQL quickly pinpoints the exact subset matching `student_id = ?` and `is_read = false`.
2. **Eliminates Sorting**: Because the index is physically stored in the order of `created_at DESC` within each `(student_id, is_read)` bucket, PostgreSQL reads the index nodes sequentially, completely avoiding the expensive sorting phase.
3. **Index-Only Scan Optimization**: If we only select index-covered columns, PostgreSQL does not need to look up table heap pages at all.

---

### 3. Query Optimization Explanation

When analyzing queries, we run `EXPLAIN ANALYZE`:
```sql
EXPLAIN ANALYZE 
SELECT id, type, message, is_read, created_at
FROM notifications
WHERE student_id = 'STU102938' AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 20;
```

#### Expected Query Plan (Before Optimization):
- `Seq Scan on notifications`: Scanning all rows.
- `Filter: ((student_id)::text = 'STU102938'::text) AND (is_read = false)`
- `Sort Key: created_at DESC`
- `Sort Method: external merge/quicksort`

#### Expected Query Plan (After Optimization):
- `Index Scan using idx_notifications_stu_unread_created on notifications`: Direct lookup ($O(\log N)$).
- `Index Cond: ((student_id)::text = 'STU102938'::text) AND (is_read = false)`
- `Limit`: Halts scanning after the first 20 records (extremely fast).

---

### 4. Cursor Pagination Details

For large notification counts, cursor-based pagination is far superior to offset-limit pagination.

#### Cursor Definition
The cursor represents a unique pointer in the ordered list. Because multiple notifications can have the exact same `created_at` timestamp, a composite cursor of `(created_at, id)` is required to guarantee uniqueness.
The cursor is serialized to Base64 to prevent client-side tampering.

- **Unencoded Cursor**: `{"created_at": "2026-06-25T08:00:00.000Z", "id": "8a3b5c7d-9e0f-4a1b-bc2d-3e4f5a6b7c8d"}`
- **Encoded Cursor**: `eyJjcmVhdGVkX2F0IjoiMjAyNi0wNi0yNVQwODowMDowMC4wMDBaIiwiaWQiOiI4YTNiNWM3ZC05ZTBmLTRhMWItYmMyZC0zZTRmNWE2YjdjOGQifQ==`

#### Cursor Query
When requesting the next page, the client provides the cursor. The server decodes it and performs the following SQL query:

```sql
SELECT id, type, message, is_read, created_at
FROM notifications
WHERE student_id = 'STU102938'
  AND is_read = FALSE
  AND (
    created_at < '2026-06-25T08:00:00.000Z' -- Fetch older items
    OR (
      created_at = '2026-06-25T08:00:00.000Z' 
      AND id < '8a3b5c7d-9e0f-4a1b-bc2d-3e4f5a6b7c8d' -- Break ties on UUID
    )
  )
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

#### Why Cursor Pagination is fast:
1. **Constant Time O(1) Search**: Instead of reading and discarding offset rows, the index direct-seeks the cursor boundary ($O(\log N)$ index seek) and streams the next 20 rows.
2. **Consistent Results**: If new notifications are inserted while the user is paging, the offset pagination would shift results, causing items to appear duplicated. Cursor pagination avoids duplicates because the cursor is anchored to a specific timestamp and record ID.

---

## STAGE 4: Caching & Scaling Architecture

### 1. Architectural Scaling Analysis

When users continuously refresh pages, retrieving notifications directly from the database causes high disk I/O, heavy connection overhead, and redundant execution of the same queries. Below is a comparative analysis of caching and scaling strategies:

| Strategy | Advantages | Disadvantages |
| :--- | :--- | :--- |
| **Redis Cache** | Sub-millisecond read latencies; reduces primary DB query volume; stores unread badge counts in memory. | Cache invalidation complexity (race conditions, stale data); additional infrastructure cost. |
| **Read Replicas** | Spreads read loads across multiple read-only database nodes; isolates write transactions from read queries. | Data replication lag; sync delay might cause a user to see stale notifications right after a refresh. |
| **Cursor Pagination** | Constant-time $O(1)$ lookup using index seeks; completely avoids slow sorting and offset scanning overhead. | Harder to jump to arbitrary page numbers; client-side cursor decoding required. |
| **Background Refresh** | Updates notification lists asynchronously in the client background; minimizes database hits. | Slightly higher client complexity; data might be slightly stale if background polling intervals are long. |
| **Lazy Loading** | Fetches data only when needed (e.g., when the user opens the notification panel). | Can cause perceived latency if loading takes time on open; doesn't solve high load if all users open it at once. |
| **WebSockets** | Enables real-time server push, bypassing the need for client polling or manual refresh hits completely. | High persistent connection overhead; requires a stateful gateway and session management. |
| **Horizontal Scaling** | Adding application servers spreads the stateless API layer load across multiple instances. | Requires an API gateway/load balancer; session synchronicity or stateless JWT architecture is required. |
| **Rate Limiting** | Protects the backend APIs from brute-force queries, script attacks, and excessive client refreshes. | Legitimate heavy users might occasionally hit limits; requires robust HTTP 429 response handling. |
| **Connection Pooling** | Reuses database TCP connections; eliminates the high handshake latency of opening a connection per request. | Must be carefully sized to prevent pool exhaustion; uses memory on database server for idle connections. |

### 2. Recommended Architecture

To achieve absolute scalability for millions of students, we recommend a **hybrid real-time push and read-isolated cached architecture**:
1. **Primary Writes & Read Replicas**: All write queries are routed to the Primary PostgreSQL database, while all read queries (`GET /notifications`) are distributed across Read Replicas.
2. **Redis Caching**:
   - Store unread badge counts per student (e.g., `student:id:unread_count`) in Redis.
   - Cache the first page of active notifications per student. Invalidate/update the cache upon new writes using the Outbox pattern.
3. **WebSockets**: Deliver new notifications in real-time to active sessions using a WebSocket cluster backed by Redis Pub/Sub for cross-node message routing.
4. **Cursor-Based Pagination & Indexing**: Use cursor pagination for subsequent pages, querying directly from the composite index on the read replicas.
5. **Connection Pooling**: Use **PgBouncer** in transaction pooling mode to keep idle connection overhead to a minimum.

---

## STAGE 5: Asynchronous Broadcast & Messaging Redesign

### 1. Shortcomings of Sequential Pseudocode

The sequential `notify_all()` implementation has critical architectural design flaws:
1. **Sequential Processing**: Iterating over all students in a loop runs in $O(N)$ time. For 100,000 students, the function will take minutes to complete.
2. **Blocking Network Calls**: Sending an email or posting to a webhook is synchronous and blocking. If one external service slows down, it halts the entire loop.
3. **No Retry Logic**: A single network error or rate limit failure causes the loop to fail, leaving subsequent students un-notified.
4. **Partial Failures**: If the system crashes mid-loop, there is no state tracking. Retrying the whole function will send duplicate emails to students who were already processed.
5. **No Queue / Memory Overflow**: Attempting to load all students into memory and processing them at once can cause Out-Of-Memory (OOM) crashes on the server.
6. **No Transaction Integrity / Outbox**: Inserting a notification into the DB and calling the external notification service are not transactional. If the email fails, the DB record stays, causing data inconsistency.

### 2. Event-Driven Messaging Architecture

To address these flaws, we decouple database writes from notification delivery using **RabbitMQ** (or Apache Kafka) and the **Database Outbox Pattern**.

#### System Workflow:
1. **Producer**: Writes the notification record to the database's `outbox` table and commits the local transaction.
2. **Outbox Publisher**: An independent, lightweight service reads the `outbox` table and publishes the messages to the RabbitMQ Exchange.
3. **RabbitMQ Broker**: Routes messages to durable queues.
4. **Consumers**: A pool of worker instances consumes messages from the queue in parallel.
5. **Retry / DLQ Queue**: Messages that fail are retried with an exponential backoff policy. If they continue to fail, they are moved to a Dead Letter Queue (DLQ) for administrative review.

```mermaid
graph TD
    API[Client API Request] -->|Start Tx| DB[(PostgreSQL Primary)]
    DB -->|Write Notification| NotificationTable[notifications table]
    DB -->|Write Outbox Event| OutboxTable[outbox table]
    API -->|Commit Tx| DB
    OutboxService[Outbox Publisher Service] -->|Poll Outbox| OutboxTable
    OutboxService -->|Publish Message| RabbitExchange[RabbitMQ Exchange]
    RabbitExchange -->|Route Event| MessageQueue[Notification Main Queue]
    MessageQueue -->|Consume Event| Worker[Notification Worker Service]
    Worker -->|Send Email/SMS| ExternalService[External Gateway/Email Service]
    Worker -->|On Failure| RetryQueue[Retry Queue - Backoff]
    RetryQueue -->|Max Retries Exceeded| DLQ[Dead Letter Queue]
```

### 3. Asynchronous Pseudocode Redesign

Below is the production-ready redesign in pseudocode:

```typescript
// Interface for Outbox Event
interface OutboxEvent {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: string;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
}

// 1. PRODUCER: Save Notification & Outbox event in a single transaction
async function createNotification(studentId: string, type: string, message: string): Promise<void> {
  const dbClient = await dbPool.connect();
  try {
    await dbClient.query('BEGIN');
    
    // Insert into notifications
    const notificationResult = await dbClient.query(
      `INSERT INTO notifications (student_id, notification_type, message, is_read) 
       VALUES ($1, $2, $3, false) RETURNING id`,
      [studentId, type, message]
    );
    const notificationId = notificationResult.rows[0].id;

    // Write Outbox Event (guarantees Atomicity)
    await dbClient.query(
      `INSERT INTO outbox (aggregate_type, aggregate_id, event_type, payload, status) 
       VALUES ($1, $2, $3, $4, 'PENDING')`,
      [
        'Notification', 
        notificationId, 
        'NotificationCreated', 
        JSON.stringify({ studentId, type, message, notificationId })
      ]
    );

    await dbClient.query('COMMIT');
  } catch (error) {
    await dbClient.query('ROLLBACK');
    throw error;
  } finally {
    dbClient.release();
  }
}

// 2. WORKER CONSUMER: Processes messages asynchronously with idempotency and retry
async function processNotificationMessage(message: RabbitMQMessage): Promise<void> {
  const { studentId, type, messageText, notificationId, idempotencyKey } = JSON.parse(message.body);

  // Idempotency check: Ensure we haven't processed this message already
  const isDuplicate = await redisClient.set(`processed_msg:${idempotencyKey}`, 'true', {
    NX: true,
    EX: 86400 // Expire key after 24 hours
  });

  if (!isDuplicate) {
    // Message already processed, acknowledge and exit
    message.ack();
    return;
  }

  try {
    // Call external delivery channel (e.g. Email/SMS/Push)
    await emailGateway.sendEmail({
      to: studentId,
      subject: `New ${type} Notification`,
      body: messageText
    });

    // Acknowledge successful processing
    message.ack();
  } catch (error) {
    const retryCount = message.properties.headers['x-retry-count'] || 0;
    
    if (retryCount < 5) {
      // Exponential backoff retry delay (2^count * 1000ms)
      const delay = Math.pow(2, retryCount) * 1000;
      await retryExchange.publish(message, {
        headers: { 'x-retry-count': retryCount + 1 },
        expiration: delay
      });
      message.ack(); // Acknowledge current message to clear from queue
    } else {
      // Send to Dead Letter Queue for manual analysis
      await dlqExchange.publish(message);
      message.ack();
    }
  }
}
```

### 4. Key Engineering Principles

* **Synchronous vs Asynchronous Operations**: Saving to the database is a fast, high-durability operation ($O(1)$ memory/disk write), whereas sending an email requires network handshakes, SMTP negotiation, and waiting for external API responses. If they happen in the same request, the HTTP server thread blocks, rapidly exhausting connection pools. Decoupling these processes ensures the API remains fast and resilient.
* **Eventual Consistency**: Decoupling means the notification is not sent *instantly* at the exact millisecond the database transaction commits. Instead, the system guarantees the notification *will* eventually be sent and delivered (guaranteed delivery), aligning with the CAP theorem's eventual consistency model.

