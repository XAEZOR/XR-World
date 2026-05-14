# XR-World: Server Architecture

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ORM)
- **Real-time**: Socket.io
- **Authentication**: JSON Web Tokens (JWT)
- **File Uploads**: Multer (stored locally in `/uploads` or potentially a cloud bucket)

## Core Architecture Patterns
The server follows a classic **Controller-Service-Route** layered architecture.

### 1. Routes (`server/src/routes/`)
- Define API endpoints and apply middleware.
- Example: `auth.routes.js`, `chat.routes.js`, `video.routes.js`.
- Uses middleware like `protect` (verifies JWT) and `authorize` (checks user rank).

### 2. Controllers (`server/src/controllers/`)
- Handle incoming HTTP requests, parse inputs, call Services or Mongoose models directly, and return JSON responses.
- `chat.controller.js`: Handles message history, file uploads for chat.
- `video.controller.js`: Handles video uploads, fetching paginated video feeds.
- `user.controller.js`: Handles profile updates, rank changes.

### 3. Socket.io Handlers
Socket logic is generally instantiated in `app.js` or a dedicated socket handler.
Events handled:
- `join_room`, `leave_room`: Manage Socket.io rooms.
- `send_message`: Saves message to DB and emits `receive_message` to the room.
- `typing`: Broadcasts typing status to room members.
- `private_message`: Direct user-to-user messaging.
- `like_message`: Toggles message likes.

### 4. Middleware (`server/src/middleware/`)
- `authMiddleware.js`: 
  - `protect`: Extracts Bearer token, verifies it, and attaches the user to `req.user`.
  - `authorize(...ranks)`: Ensures `req.user.rank` is high enough to access an endpoint.
- `upload.js`: Multer configuration for handling multipart/form-data (images and videos).

### 5. File Management
Files (avatars, message attachments, videos) are uploaded via Multer and stored in the `server/uploads/` directory. They are served statically by Express (`app.use('/uploads', express.static(...))`).

<!-- Dummy update 8 2026-05-14 22:01:07 -->

<!-- Dummy update 11 2026-05-14 22:01:09 -->
