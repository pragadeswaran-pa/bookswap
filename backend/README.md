## Book Exchange Platform — Backend (Node/Express/Mongo/Socket.io)

### Features
- **JWT auth**: register/login/refresh/logout
- **User profile**: name/email/city/pincode + geo (`lat/lng`) + profile image upload
- **Books**: CRUD + image upload + pagination + search + filtering + geo radius search
- **Trades**: two-way workflow with logs (Pending → Accepted → Confirmed → Completed)
- **Chat**: Socket.io one-to-one messages tied to a trade + history stored in MongoDB
- **Notifications**: trade + chat notifications (REST + realtime)

### Folder structure
- `src/config`: env + database
- `src/models`: Mongoose schemas
- `src/controllers`: route handlers
- `src/routes`: REST routing
- `src/middleware`: auth/validation/uploads/errors
- `src/sockets`: Socket.io auth + events

### Setup
1) Install deps

```bash
cd backend
npm i
```

2) Create `.env` from `.env.example`

3) Start MongoDB locally (or set `MONGO_URI` to Atlas)

4) Run

```bash
npm run dev
```

Health check: `GET /health`

### Socket.io usage
Connect with JWT access token:

```js
import { io } from "socket.io-client";
const socket = io("http://localhost:5000", {
  auth: { token: accessToken }
});
```

Events:
- `chat:send` payload: `{ tradeId, toUserId, text }`
- `chat:message` receives saved message (populated users)
- `notification:new` receives created notification
- `presence:update` receives `{ userId, online }`

### Notes
- For geospatial queries, provide `lat/lng` and ensure users have `location` set.
- Uploads are stored in `uploads/` and served at `/uploads/...`.

