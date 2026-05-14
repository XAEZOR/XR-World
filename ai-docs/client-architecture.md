# XR-World: Client Architecture

## Tech Stack
- **Framework**: React + Vite
- **Styling**: Vanilla CSS (`index.css`) & Material-UI (MUI) components (for structure/layout where appropriate, heavily overridden with custom CSS vars)
- **State Management**: Zustand
- **Real-time**: Socket.io-client
- **Icons**: HugeIcons (`@hugeicons/react`, `@hugeicons/core-free-icons`)
- **Routing**: React Router DOM
- **Animations**: Framer Motion

## Core Architecture Patterns

### 1. State Management (Zustand)
Located in `client/src/store/`:
- **`authStore.js`**: Manages the logged-in user, JWT token (saved in localStorage), login/register functions, and auth initialization.
- **`chatStore.js`**: Manages the currently selected room, messages in that room, typing users, and pagination history.
- **`notificationStore.js`**: Manages the user's notifications (friend requests, mentions, system alerts).
- **`themeStore.js`**: Manages UI theming preferences.
- **`videoStore.js`**: Manages the video feed for the "Scroll" (TikTok) tab, including current video index and autoplay settings.

### 2. Socket Integration
- Handled primarily by `client/src/hooks/useSocket.js`. 
- Implements a singleton pattern (`getSocket()`) to ensure only one connection exists.
- The `useSocket` hook sets up event listeners for `receive_message`, `user_typing`, `message_liked`, `user_status`, etc.

### 3. Component Structure
- **Pages** (`client/src/pages/`):
  - `ChatPage.jsx`: The main layout that holds the Sidebar, Friends Panel, and the Tab rendering system.
  - `tabs/`: Sub-components that represent the content of each tab (HomeTab, ExploreTab, ScrollTab, etc.).
  - `FeedPage.jsx`: The "Wall" component.
  - `ScrollPage.jsx`: The "TikTok" vertical video feed.
  - `AdminPage.jsx`: For high-rank users to manage platform roles and settings.
- **Components** (`client/src/components/`):
  - Modals and global UI widgets (`MegaProfileModal.jsx`, `PrivateInboxModal.jsx`, `UserContextMenu.jsx`).
  - Interactive widgets (`XarvisChat.jsx`, `SoftAurora.jsx` for WebGL backgrounds).
  - Reusable UI bits (`RankIcon.jsx`).

### 4. Styling Methodology
The project strictly uses **Vanilla CSS** with CSS Variables (e.g., `--bg-800`, `--brand`, `--text-primary`) defined in `index.css`. Tailwind is configured but its use is minimized in favor of raw CSS for complex animations and glassmorphic designs. Material-UI components are styled using the `sx` prop to map to these CSS variables.

<!-- Dummy update 2 2026-05-14 22:01:04 -->

<!-- Dummy update 3 2026-05-14 22:01:04 -->

<!-- Dummy update 13 2026-05-14 22:01:10 -->
