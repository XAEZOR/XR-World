# XR-World

<div align="center">
  <img src="client/assets/images/hlogo.png" alt="XR-World Logo" width="300"/>
  <p><strong>An Extended Reality & Social Ecosystem</strong></p>
</div>

---

XR-World is a state-of-the-art social platform designed for high-performance real-time communication and community engagement. Built with a robust MERN stack.

## ✨ Features

The platform is organized into several dedicated tabs, each offering a unique immersive experience:

- **🏠 Home**: The central hub for real-time community interaction. Join public or password-protected rooms, participate in multi-threaded conversations, and share media instantly.
- **📰 Wall (Friends Feed)**: A social ecosystem where you can see updates from your network, post your own content, and engage with the community wall.
- **🎥 Scroll**: A high-performance, vertical video feed (TikTok-style) featuring smooth snap-scrolling, autoplay, and immersive uploader profiles.
- **🤖 Ask (XARVIS AI)**: Your personal AI assistant powered by advanced WebGL shaders. Get help with coding, system information, or just chat with the XARVIS neural core.
- **💬 Inbox & DMs**: Secure, real-time private messaging system with integrated media sharing and notification tracking.
- **⭐ Visual Rank System**: A comprehensive 12-level hierarchy (Guest to Owner) with custom visual icons reflected in every interaction across all tabs.
- **🛠️ Admin Center**: Advanced management tools for authorized users to control roles, moderation, and platform settings.
- **🤖 Autonomous AI Content Pipeline**: A cron-scheduled system that crawls real-world trends, uses DeepSeek LLM for caption generation and persona management, and Pollinations.ai for image creation to automatically publish engaging content to the Community Wall.
- **🔍 Explore & More**: Discover new rooms, trending content, and upcoming features like **Watch** (Video sharing) and **Read** (Documentation/Blogs).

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

| <img src="readme_imgs/scroll.png" width="400" /> | <img src="readme_imgs/adminpanel_aisection.png" width="400" /> |
| :---: | :---: |
| **Immersive Video Scroll** | **Admin Panel & AI Center** |

| <img src="readme_imgs/ai_post.png" width="400" /> | |
| :---: | :---: |
| **Automated AI Posts** | |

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
