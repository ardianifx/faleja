# FA LEJA
A prototype of a one-to-one messaging and WebRTC voice/video calling web app. Interface in Albanian. No npm dependencies.

## Run locally
1. Install Node.js 20 or newer.
2. Open a terminal in this folder and run `npm start`.
3. Open http://localhost:3000.
4. Register two different usernames (use a normal and private browser window, or two browser profiles). Both accounts must be online for calls. Allow camera/microphone when prompted.

## Deploy
Use a Node host that supports a continuously running server and server-sent events, with HTTPS and persistent storage (set DATA_FILE to a writable persistent path). Static-only deployment and short-lived serverless functions are not suitable. Set SECURE_COOKIE=1 when served over HTTPS. PORT is set by your host. Phones must access the same HTTPS server. A web app shortcut can be added to the home screen on supported browsers; this is not an App Store package.

WebRTC uses a public STUN server by default. For reliable calls across restrictive networks, configure an authenticated TURN service using ICE_SERVERS (JSON array of RTCIceServer objects). Use short-lived TURN credentials in a production deployment rather than distributing long-lived secrets.

## Scope / limitations
Includes real-time one-to-one text messages, basic accounts with salted scrypt password hashes, online presence, incoming call UI, camera/mic controls and local JSON message storage. No push notifications when closed, attachments, group calls, password recovery or end-to-end encrypted text messages. Calls use standard WebRTC transport encryption. Sessions are stored in memory and reset on restart. Accounts can discover all other registered usernames. This is a single-instance prototype, not production-hardened: before public launch add abuse controls, privacy features, proper database/session storage, encrypted-at-rest backups, and security review. Do not use for sensitive conversations until hardened.

## Web push
Set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY as private hosting environment variables (never commit the private key). Install npm dependencies before starting. On iOS 16.4+, add to Home Screen, launch the installed web app and tap Aktivizo njoftimet. Notifications show generic text, not message content. Subscriptions use the same local JSON storage as accounts and can be lost on ephemeral hosting. Each account can keep up to ten subscriptions. Notification delivery is best effort.

## Personal code and persistent storage
Set DATABASE_URL to the private Postgres connection URL in Render. The app uses a single-instance JSONB snapshot and awaits database writes before acknowledging changes. On Render, startup fails rather than silently using ephemeral files if DATABASE_URL is absent. Free Postgres has an expiration date; export/migrate before expiration. Existing local data is imported only if it is still present on the first database-backed startup. New accounts choose a username once, then receive a random 128-bit personal code; only its SHA-256 hash is stored. Existing accounts may use their original credentials and generate a code once. Sessions persist with a hashed token and a 180-day expiration. Keep the code private; there is no recovery flow. Run npm install before npm start.
