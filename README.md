"# COLLAB-CODE-EDITOR" 
# Day 3 — Real-time Sockets + Code History

## What was missing before

Your frontend `socket.js` was already emitting `join-room`, `code-change`, `send-message`, `typing` — but there was **no Socket.IO server on the backend** to receive any of it. Real-time sync literally could not have worked until now.

## 1. Run this SQL first (Neon SQL Editor)

Run `add_code_history.sql` — it's additive, does NOT drop your existing tables. Adds a `code_history` table for version snapshots (Phase 2.6).

## 2. File placement

```
Server/
├── server.js                          ← REPLACE (now attaches Socket.IO)
├── sockets/
│   └── socketHandler.js               ← NEW (all real-time logic lives here)
├── models/
│   └── CodeHistory.js                 ← NEW
├── controllers/
│   └── roomController.js              ← REPLACE (added save/load/history/restore)
└── routes/
    └── roomRoutes.js                  ← REPLACE (added 4 new endpoints)
```

```
Client/src/
├── App.jsx                            ← REPLACE (Save button now hits backend, not localStorage)
└── services/
    └── api.js                         ← REPLACE (added saveCodeAPI, loadCodeAPI, history, restore)
```

## 3. What each socket event does now

| Event (client emits) | Server behavior |
|---|---|
| `join-room` | Validates room exists, sends back saved code via `receive-code`, broadcasts `user-joined` + updated `users-list` |
| `code-change` | Broadcasts to others instantly, saves to DB 1.5s after typing stops (debounced) |
| `typing` | Broadcasts typing indicator to others in the room |
| `send-message` | Broadcasts instantly + persists to `messages` table |
| `leave-room` / disconnect (tab close, refresh) | Removes user from room, broadcasts `user-left` + updated `users-list` |

## 4. New REST endpoints (manual save / history)

All require `Authorization: Bearer <token>`.

| Method | URL | Purpose |
|---|---|---|
| POST | `/api/rooms/:roomId/save-code` | Manual save (Save button) — body: `{ "code": "..." }` |
| GET | `/api/rooms/:roomId/load-code` | Get latest saved code + language |
| GET | `/api/rooms/:roomId/history` | List last 20 saved versions |
| POST | `/api/rooms/:roomId/restore/:snapshotId` | Restore an old version as current code |

## 5. Setup

```
cd Server
npm run dev
```

```
cd Client
npm run dev
```

## 6. Test flow

1. Open the app in **two different browsers** (or one normal + one incognito), log in as two different users
2. Both join the **same room** (share the room ID from Dashboard)
3. Type in one editor → should appear in the other within a second (real-time sync)
4. Send a chat message from one → should appear in both instantly
5. Click "Save" → alert confirms save; check Neon `code_history` table — a new row should appear
6. Close one tab → the other should see the user disappear from the "Connected Users" list

## Note on Phase 2.6 (full History UI)

The backend for code history is ready (`/history`, `/restore/:snapshotId`), but there's no frontend panel to browse/restore versions yet — that's a good Day 4 or "Advanced Features" task if you want a visual history dropdown.
