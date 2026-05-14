# XR-World: Features & Analogies

To understand XR-World quickly, map its features to these real-world equivalents.

## 1. The Home Tab -> Discord Servers
- **What it is**: A list of persistent chat rooms.
- **Features**: Real-time messaging, typing indicators, image attachments, message liking, threaded replies within messages. Rooms can be public or password-protected.
- **Code Context**: `ChatPage.jsx`, `Room.js`, `Message.js`, `chatStore.js`.

## 2. The Wall Tab -> Facebook / X (Twitter) Feed
- **What it is**: A chronological feed of posts created by users.
- **Features**: Users can write text posts, attach images, and others can like and comment on them.
- **Code Context**: `FeedPage.jsx`, `News.js`, `news.controller.js`.

## 3. The Scroll Tab -> TikTok / Instagram Reels
- **What it is**: A vertical, full-screen video scrolling experience.
- **Features**: Snap-scrolling (IntersectionObserver), auto-playing videos, liking, commenting, following uploaders.
- **Code Context**: `ScrollPage.jsx`, `Video.js`, `videoStore.js`.

## 4. The Ask Tab -> ChatGPT Interface
- **What it is**: An interactive AI chat interface named XARVIS.
- **Features**: Answers queries, has a high-tech UI, and features a dynamic WebGL background (`SoftAurora.jsx`) to make the AI feel "alive".
- **Code Context**: `XarvisChat.jsx`.

## 5. Rank & Admin System -> MMO Guild Ranks
- **What it is**: Users have ranks from 0 to 12. 
- **Features**: 
  - Visual distinction: Higher ranks get unique username colors and SVG badges next to their name globally (in chat, on the wall, in video comments).
  - Privileges: High-rank users (Moderators/Admins/Owners) can delete others' messages, ban users, and access the Admin Panel (`AdminPage.jsx`).
- **Code Context**: `constants/ranks.js`, `RankIcon.jsx`.

<!-- Dummy update 4 2026-05-14 22:01:05 -->

<!-- Dummy update 5 2026-05-14 22:01:06 -->

<!-- Dummy update 6 2026-05-14 22:01:06 -->

<!-- Dummy update 7 2026-05-14 22:01:07 -->

<!-- Dummy update 10 2026-05-14 22:01:08 -->

<!-- Dummy update 12 2026-05-14 22:01:10 -->
