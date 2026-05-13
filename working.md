# XR-World: System Design & Workflow

This document provides a detailed breakdown of the system architecture, technology stack, and operational workflows of the XR-World platform.

---

## 🏗️ 1. System Design Overview

XR-World is designed as a modular, real-time social ecosystem utilizing a decoupled Client-Server architecture.

### **Core Architecture**
- **Type**: Full-stack MERN (MongoDB, Express, React, Node.js) Application.
- **Frontend**: A high-performance Single Page Application (SPA) optimized for real-time interactions.
- **Backend**: A dual-layered server handling both RESTful API requests and bi-directional WebSocket communication.
- **Database**: Document-oriented NoSQL storage for flexible data modeling and high-speed retrieval.

### **Communication Model**
- **HTTP/REST**: Used for transactional operations such as authentication, profile management, and bulk data fetching (feeds, settings).
- **WebSockets (Socket.io)**: Powers the "live" pulse of the platform, including room-based chats, private messaging, online status tracking, and instant system notifications.

---

## 💻 2. Detailed Tech Stack

### **Frontend (Client)**
- **Framework**: `React.js` (bootstrapped with `Vite` for ultra-fast HMR).
- **State Management**: `Zustand` (centralized stores for Auth, Chat, Notifications, and UI Themes).
- **Styling**: 
    - `Tailwind CSS`: For rapid, utility-first UI development.
    - `Material UI (MUI)`: For complex components and consistent design patterns.
- **Animations**: `Framer Motion` for smooth page transitions and micro-interactions.
- **WebGL Rendering**: `OGL` for advanced visual effects (e.g., XARVIS AI aurora/shader backgrounds).
- **Communication**: `Axios` for API calls and `Socket.io-client` for real-time events.

### **Backend (Server)**
- **Runtime**: `Node.js`.
- **Framework**: `Express.js` (Middleware-heavy architecture for security and routing).
- **Database ORM**: `Mongoose` (schema-based modeling for MongoDB).
- **Real-time Engine**: `Socket.io` (Namespace and Room management).
- **Security**: 
    - `JWT (JSON Web Tokens)`: Stateless authentication.
    - `Bcrypt.js`: Industry-standard password hashing.
    - `CORS`: Cross-Origin Resource Sharing management.
- **Media Handling**: `Cloudinary` (Cloud storage) and `Multer` (File upload processing).

---

## 🔄 3. Operational Workflows

### **A. Authentication & Security Workflow**
1. **Request**: User submits credentials via the `LoginPage`.
2. **Validation**: Server verifies user against MongoDB using `Bcrypt`.
3. **Issuance**: Server generates a `JWT` containing user identity.
4. **Persistence**: Client receives JWT, updates `authStore`, and attaches the token to the `Authorization` header for subsequent API requests.
5. **Guard**: Backend middleware validates the JWT for all protected routes.

### **B. Real-time Communication Workflow (Chat Rooms)**
1. **Connection**: Upon login, the client establishes a Socket.io connection.
2. **Joining**: User enters a room; the server adds the socket instance to a specific `roomID`.
3. **Messaging**: 
    - Client emits a `send_message` event.
    - Server persists the message in the `Message` collection.
    - Server broadcasts the message to all clients in that `roomID`.
4. **Visuals**: UI updates instantly via `chatStore` state updates.

### **C. Content Discovery (Scroll & Wall)**
- **Wall Feed**: Fetches posts from the `News` collection via a standard GET request, sorted by timestamp.
- **Scroll (Vertical Video)**: Uses a dedicated `Video` model. The frontend implements a high-performance snap-scroll container that lazy-loads media from `Cloudinary` as the user scrolls.

### **D. AI Integration (XARVIS)**
- **Interface**: A dedicated futuristic terminal-style UI.
- **Processing**: Chat queries are sent to the backend, which interacts with the AI logic/API.
- **Visual Feedback**: Real-time WebGL shader updates simulate a "neural core" processing state.

### **E. Administrative Workflow**
- **Access Control**: Users with `role: 'admin'` or higher gain access to the `Admin Center`.
- **Management**: Admins can fetch all users/rooms, modify roles, delete reports, and update global platform settings (`Setting` model).

---

## 📂 4. Project Structure (Points of Interest)

- **`client/src/store/`**: The brain of the frontend, managing global state across tabs.
- **`server/src/models/`**: The blueprint of the data ecosystem (Users, Rooms, Messages, Videos).
- **`server/src/controllers/`**: Logic layer where API requests are processed and DB interactions occur.
- **`server/src/routes/`**: The entry points for all frontend-backend interactions.
- **`start.sh`**: A convenience script that orchestrates the simultaneous startup of both frontend and backend dev servers.
