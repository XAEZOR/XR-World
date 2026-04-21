# XR-World Client — Vercel Deployment

## Build Settings (Vercel Dashboard)
- **Framework Preset:** Vite
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

## Environment Variables (Vercel Dashboard → Settings → Environment Variables)

| Name | Value | Environment |
|------|-------|-------------|
| `VITE_API_URL` | `https://YOUR-APP.onrender.com` | Production |

> Replace `YOUR-APP` with your actual Render service name.  
> Do **not** add a trailing slash.

## Notes
- `vercel.json` is already configured to rewrite all routes to `index.html` for React Router SPA support.
- Socket.IO and API calls automatically use `VITE_API_URL` in production; Vite proxy handles local dev with no changes needed.
