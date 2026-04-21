# XR-World Server — Render Deployment

## Service Settings (Render Dashboard)
- **Environment:** Node
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `node --experimental-vm-modules server.js`
- **Auto-Deploy:** Yes (from `main` branch)

## Environment Variables (Render Dashboard → Environment)

| Name | Value |
|------|-------|
| `PORT` | `5000` |
| `NODE_ENV` | `production` |
| `MONGO_URI` | `mongodb+srv://...` (your Atlas URI) |
| `JWT_SECRET` | `<random 32+ char string>` |
| `JWT_REFRESH_SECRET` | `<random 32+ char string>` |
| `JWT_ACCESS_EXPIRY` | `15m` |
| `JWT_REFRESH_EXPIRY` | `7d` |
| `CLIENT_URL` | `https://YOUR-APP.vercel.app,http://localhost:5173` |
| `UPLOAD_DIR` | `uploads` |

> **CLIENT_URL** accepts comma-separated origins — include both your Vercel URL and localhost for development.

## Important Notes

### File Uploads
Render's filesystem is **ephemeral** — uploaded files (avatars, videos, etc.) are lost on redeploy.  
For production persistence, integrate Cloudinary or AWS S3 (credentials already in env schema).  
During testing, local uploads work fine between restarts.

### WebSocket (Socket.IO)
Render supports WebSockets on all paid plans. On the free plan, connections may drop after 30s of inactivity — Socket.IO's reconnection logic handles this automatically.

### CORS
The server reads `CLIENT_URL` as a comma-separated list. Update it whenever your Vercel URL changes.
