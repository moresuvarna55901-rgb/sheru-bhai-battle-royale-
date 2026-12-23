# SHERU BHAI BATTLE ROYALE — Online Starter

This is a first playable online 3D arena prototype. It includes a shared room, server-assigned player identities, server-validated movement, a small 3D island-town scene, desktop keyboard controls and mobile touch joystick.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` on a browser. Open it on a second device on the same network using the host computer's LAN IP and port 3000.

## Deploy online
Deploy this folder to a Node.js hosting provider that supports persistent WebSocket connections. Set the start command to `npm start` and expose the provider's assigned port. Use HTTPS/WSS in production. Do not expose admin secrets in client code.

## Current scope
This is an online multiplayer movement prototype, not a finished commercial battle royale. It does not yet include matchmaking across multiple rooms, accounts, voice chat, a full map, aircraft/parachute, inventory, progression, anti-cheat, or a 50-player load-tested production server. Those require additional development and hosting.
