# XR-World

<div align="center">
  <img src="client/assets/images/hlogo.png" alt="XR-World Logo" width="300"/>
  <p><strong>A Premium MERN-Stack Real-Time Social Ecosystem</strong></p>
</div>

---

XR-World is a state-of-the-art social platform designed for high-performance real-time communication and community engagement. Built with a robust MERN stack, it combines traditional chat features with modern AI integration and vertical video feeds.

## ✨ Features

The application is structured into specialized tabs, each offering a unique way to interact with the XR-World ecosystem:

- **🏠 Home**: The central communication hub. Access global chat rooms, manage private conversations, and interact with the community in real-time.
- **📰 Wall**: A social feed dedicated to your friends. Post updates, share media, and keep up with your network's latest activities.
- **🔍 Explore**: Discover new content and communities across the platform through a curated grid interface.
- **🎥 Scroll**: An immersive, TikTok-style vertical video feed featuring smooth snap-scrolling, autoplay, and rich user interactions.
- **📺 Watch**: A dedicated space for long-form video content and live streams (Coming Soon).
- **📚 Read**: Access articles, documentation, and community-written stories in a clean, readable format (Coming Soon).
- **🤖 Ask**: Interact with **XARVIS**, our advanced AI assistant. Experience a stunning Soft Aurora WebGL background while getting technical help.

### 🛠️ Core Systems
- **Visual Rank System**: 12 distinct rank levels (Guest to Owner) with custom-designed icons integrated across all tabs.
- **Notification Engine**: Real-time alerts for friend requests, mentions, and private messages.
- **Admin Suite**: Powerful tools for moderators and administrators to manage users and platform roles.
- **Premium Design**: A high-performance interface with glassmorphism, fluid animations, and a responsive dark-mode aesthetic.

## 🛠️ Tech Stack

### Frontend
- **React.js (Vite)**: Lightning-fast development and build.
- **Material UI & Tailwind CSS**: Hybrid styling for maximum flexibility.
- **Framer Motion**: Smooth micro-animations and transitions.
- **Zustand**: Lightweight and scalable state management.
- **Socket.io-client**: Low-latency bi-directional communication.
- **OGL**: High-performance WebGL renderer for aurora effects.

### Backend
- **Node.js & Express**: Scalable server-side architecture.
- **MongoDB (Mongoose)**: Document-oriented data storage.
- **Socket.io**: Real-time event handling.
- **JWT & Bcrypt**: Secure authentication and password hashing.
- **Cloudinary/Multer**: Efficient media handling and storage.

## 📸 Screenshots

| <img src="readme_imgs/home.png" width="400" /> | <img src="readme_imgs/ask.png" width="400" /> |
| :---: | :---: |
| **Real-time Chat Rooms** | **XARVIS AI Assistant** |

| <img src="readme_imgs/friendswall.png" width="400" /> | <img src="readme_imgs/profilepage.png" width="400" /> |
| :---: | :---: |
| **Community Wall** | **User Profiles** |

| <img src="readme_imgs/privatechats.png" width="400" /> | <img src="readme_imgs/friends.png" width="400" /> |
| :---: | :---: |
| **Private Messaging** | **Friends System** |

> [!NOTE]
> Screenshots are located in `readme_imgs`. Add your own screenshots to this folder to update the display above.

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/ayuzhjha/XR-World.git
cd XR-World

# Install dependencies for both parts
cd server && npm install
cd ../client && npm install
```

### 3. Setup Environment
Create a `.env` file in the `server` folder:
```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
NODE_ENV=development
```

### 4. Run
You can use the provided start script for convenience:
```bash
# From the root directory
bash start.sh
```
Alternatively:
- Backend: `cd server && npm run dev`
- Frontend: `cd client && npm run dev`

---

<div align="center">
  <p>Built with ❤️ by the XR-World Team</p>
  <img src="client/assets/images/logo.png" width="50" opacity="0.5" />
</div>
