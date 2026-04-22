# XR-World

<div align="center">
  <img src="client/assets/images/hlogo.png" alt="XR-World Logo" width="300"/>
  <p><strong>A Premium MERN-Stack Real-Time Social Ecosystem</strong></p>
</div>

---

XR-World is a state-of-the-art social platform designed for high-performance real-time communication and community engagement. Built with a robust MERN stack, it combines traditional chat features with modern AI integration and vertical video feeds.

## ✨ Features

### 🏢 Community & Chat
- **Global Chat Rooms**: Real-time messaging with support for image attachments, likes, and nested reply threads.
- **Private Messaging**: Secure DM system with live typing indicators and unread message tracking.
- **Visual Rank System**: 12 distinct rank levels (Guest to Owner) featuring custom-designed icons integrated across the entire platform.
- **Admin Panel**: Comprehensive dashboard for role management and user control.

### 🤖 Intelligence & Social
- **XARVIS AI Assistant**: A dedicated AI companion in the **Ask** tab, powered by a stunning Soft Aurora WebGL background.
- **Scroll Feed**: Mobile-optimized, vertical video feed (TikTok-style) with snap-scrolling and autoplay.
- **Friends Wall**: A social feed for status updates, media sharing, and community interaction.
- **Notification Engine**: Real-time alerts for friend requests, mentions, and system updates.

### 🎨 Design & Experience
- **Premium UI**: Sleek dark mode by default with glassmorphism and modern typography.
- **Immersive Shaders**: Advanced WebGL background animations (using OGL) for specific modules like XARVIS.
- **Fully Responsive**: Optimized for both desktop and mobile viewports.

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
