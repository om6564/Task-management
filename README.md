# Secure Task Management Application

A production-ready full-stack Task Management Application built to demonstrate robust backend architecture, end-to-end payload encryption, secure authentication, and modern user interface design.

## Live Demo & Repository
- **GitHub Repository:** [https://github.com/om6564/Task-management.git](https://github.com/om6564/Task-management.git)
- **Live URL:** [Deployed on Vercel](#) *(Add live URL here after Vercel deployment)*

## Architecture Explanation
This application uses a modular Full-stack Next.js architecture (App Router):
- **Frontend Layer:** Built using React and Tailwind CSS, deployed seamlessly. Uses Client Components for interaction and dynamic responsive state management.
- **Backend APIs:** Next.js API Routes provide RESTful endpoints for Tasks and Authentication. These run securely on edge/node runtimes depending on configuration.
- **Database Layer:** Standardized via Mongoose connecting to a MongoDB Atlas cluster. Includes automatic handling with an in-memory test database fall-back if variables aren't provided.
- **Authentication:** Custom stateless JWT generated on the server and issued directly into an **HTTP-only, Secure Cookie**, effectively thwarting typical XSS attacks vs local storage tokens. Passwords hashed using `bcryptjs`.
- **E2E Data Encryption:** The `description` field for every task undergoes AES-256 encryption within the client browser (using `crypto-js`) before ever traveling over the network. The backend only ever stores and retrieves the ciphertext. Only the client can dynamically decrypt the strings.

## Setup Instructions

### 1. Requirements
Ensure you have [Node.js](https://nodejs.org/en/) installed on your local machine.

### 2. Environment Variables
Create a `.env.local` file in the root directory mirroring the following setup:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/database_name
JWT_SECRET=your_super_secret_jwt_string
NEXT_PUBLIC_ENCRYPTION_KEY=0123456789abcdef0123456789abcdef
```
*(If `MONGO_URI` is omitted, the project relies on local memory server fallback depending on your strict mode).*

### 3. Installation
Install dependencies:
```bash
npm install
```

### 4. Running Locally
Start your local dev server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

## Sample API Documentation

### 1. User Registration
- **Endpoint:** `POST /api/auth/register`
- **Description:** Validates user data, hashes password, registers user, and sends a JWT token securely stored inside an HttpOnly cookie.
#### Request Body:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecureString123!"
}
```
#### Success Response (201 Created)
```json
{
  "message": "Registered successfully",
  "user": {
    "id": "64df8a9bf3e...",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```
*(Note: A `token` is actively placed in an HttpOnly header).*

### 2. Create Task
- **Endpoint:** `POST /api/tasks`
- **Description:** Adds a new task utilizing dynamic AES payload encryption. Must be authenticated via cookie.
#### Request Body:
```json
{
  "title": "Finish Documentation",
  "description": "U2FsdGVkX1+v52a...", // Ciphertext
  "status": "In Progress"
}
```
#### Success Response (201 Created)
```json
{
  "task": {
    "_id": "64dbf11bb4...",
    "userId": "64df8a9bf3e...",
    "title": "Finish Documentation",
    "description": "U2FsdGVkX1+v52a...",
    "status": "In Progress",
    "createdAt": "2023-11-20T12:00:00Z",
    "updatedAt": "2023-11-20T12:00:00Z"
  }
}
```

### 3. Fetch Tasks
- **Endpoint:** `GET /api/tasks?page=1&limit=10&status=Pending`
- **Description:** Returns paginated task data bound strictly to the logged-in user.
#### Success Response (200 OK)
```json
{
  "tasks": [
    {
      "_id": "64dbf11bb4...",
      "title": "Daily Standup",
      "description": "U2FsdGVkX1/XyTz...",
      "status": "Pending",
      "createdAt": "2023-11-20T09:00:00Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```
