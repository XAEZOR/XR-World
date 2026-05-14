# XR-World: Database Schema

This document outlines the core MongoDB collections powered by Mongoose.

## 1. User (`User.js`)
The central entity for identity and authentication.
- `username`: String (Unique)
- `email`: String (Unique)
- `password`: String (Hashed)
- `rank`: Number (0-12, determines access level and UI color)
- `avatar`: String (File reference to `/uploads`)
- `status`: String (`online`, `offline`, `away`, `busy`)
- `usernameColor`: String (Custom hex color override)

## 2. Room (`Room.js`)
Represents a chat room in the "Home" tab.
- `name`: String
- `description`: String
- `hasPassword`: Boolean
- `password`: String (Hashed)
- `owner`: ObjectId (User)
- `accessLevel`: Number (Minimum rank required to join)

## 3. Message (`Message.js`)
A single chat message within a Room.
- `roomId`: ObjectId (Room)
- `userId`: ObjectId (User)
- `content`: String
- `type`: String (`public__message`, `action__message`, etc.)
- `likes`: Array of ObjectId (User)
- `replies`: Array of embedded objects `{ author, content, createdAt }`
- `hasFile`: Boolean
- `fileId`: ObjectId (Upload)

## 4. Video (`Video.js`)
Represents a video post in the "Scroll" (TikTok) tab.
- `uploader`: ObjectId (User)
- `videoUrl`: String
- `thumbnailUrl`: String
- `caption`: String
- `tags`: Array of Strings
- `likes`: Array of ObjectId (User)
- `comments`: Array of embedded objects
- `views`: Number

## 5. News (`News.js`)
Represents a post on the "Wall" (Facebook feed) tab.
- `author`: ObjectId (User)
- `content`: String
- `imageUrl`: String
- `likes`: Array of ObjectId (User)
- `comments`: Array of embedded objects

## 6. Friend (`Friend.js`)
Tracks social relationships.
- `requester`: ObjectId (User)
- `recipient`: ObjectId (User)
- `status`: String (`pending`, `accepted`, `rejected`)

## 7. PrivateMessage (`PrivateMessage.js`)
Direct messages between two users (Inbox).
- `sender`: ObjectId (User)
- `recipient`: ObjectId (User)
- `content`: String
- `read`: Boolean
- `hasFile`: Boolean

## 8. Notification (`Notification.js`)
System or social alerts.
- `recipient`: ObjectId (User)
- `notifier`: ObjectId (User)
- `type`: String (`friend_request`, `friend_accepted`, `mention`, `rank_change`, etc.)
- `viewed`: Boolean

## 9. Upload (`Upload.js`)
Tracks all uploaded files for cleanup and reference.
- `fileName`: String
- `originalName`: String
- `mimetype`: String
- `size`: Number
- `uploader`: ObjectId (User)

<!-- Dummy update 9 2026-05-14 22:01:08 -->
