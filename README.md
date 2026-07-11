# Voxel Shooter — Multiplayer Server Setup

This is a small WebSocket relay server. It doesn't run the game itself — each
player's browser still runs the full game (including their own AI enemies).
The server just relays player positions, shot effects, and scores between
everyone in the same room (up to 4 players), so you can see and hear each
other in the same world.

## Deploy it for free on Render.com (~5 minutes)

1. Go to https://render.com and sign up (free tier is fine).
2. Create a new **GitHub repo** (or a Gist works too, but a repo is easiest)
   containing just these two files: `server.js` and `package.json`.
   - If you don't want to use GitHub, Render also supports deploying from a
     public Git URL or you can use **Railway.app** / **Glitch.com** instead —
     the steps are nearly identical everywhere.
3. In Render, click **New +** → **Web Service**.
4. Connect your GitHub repo.
5. Settings:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
6. Click **Create Web Service**. Wait ~1-2 minutes for the first deploy.
7. Once live, Render gives you a URL like:
   `https://voxel-shooter-mp-relay.onrender.com`
8. **Important**: WebSockets need the `wss://` (secure) prefix, not `https://`.
   So in the game's multiplayer lobby, enter:
   `wss://voxel-shooter-mp-relay.onrender.com`
   (same hostname, just swap `https` for `wss`)

## Playing with friends

1. Everyone opens the game and goes to the Lobby.
2. Everyone enters the **same Server address** (the wss:// URL above) and the
   **same Room code** (any word you all agree on, e.g. "friday-night").
3. Everyone picks a name and taps **Connect**, then picks their loadout/map
   and taps **Deploy**.
4. You'll all see each other moving around, shooting, and a live scoreboard
   in the top-right.

## Notes / limitations

- Free hosting tiers (Render, Railway, Glitch) usually "sleep" the server
  after a period of inactivity — the first connection after a while might
  take 10-30 seconds to wake it up. That's normal.
- This version does not sync AI enemies or let players damage each other —
  each player fights their own local enemies but shares the same visual
  world, positions, shots, and scores. Let me know if you'd like true shared
  enemies or player-vs-player damage — that's a bigger next step (needs an
  authoritative server or a host-migration system) and I'm happy to build it
  if this first version works well for you.
- Max 4 players per room (matches what you asked for). Change `MAX_PLAYERS`
  in `server.js` if you want more.
