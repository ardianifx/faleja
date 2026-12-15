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

## Background call notifications
A pending invitation lasts 60 seconds; tapping a push opens the app where the recipient can accept while the caller remains connected. Unanswered/cancelled invitations produce a missed call notification. Both users must have active sessions, and background recipients must have opted into web push. No native iOS CallKit or continuous background ringing. Pending calls are in memory. Sessions now last 180 days and are hashed in the local data file; the free Render filesystem remains ephemeral. PostgreSQL migration is still pending.

## FA redesign
FA adds a home dashboard, partner invitation codes (15-minute expiration), shared day counter, shared dated events and Miss You messages/push. The couple endpoints authorize access only to the two paired accounts. Existing user search/chat remains available; pairing does not yet restrict ordinary chat. Memories is a clearly labeled placeholder; media uploads and voice messages are not implemented. Data continues to use the ephemeral local file on free Render until the database is connected. Existing notifications/calls remain web-based, not native CallKit.

## Private partner media
Partner pairing is now required for chat, calls, media and shared album. Media files are served only after authenticated membership checks; they are not public static assets. Uploads accept selected raster image, video and audio formats, are capped at 12 MB each, 100 MB per pair and 300 MB total. Voice recording is capped at 60 seconds. Files live in private-media (or MEDIA_DIR) outside the static routes. Both media files and metadata remain ephemeral on free Render until durable storage is attached. No end-to-end encryption; do not upload sensitive media to this prototype. Album owners can delete their own uploads.

## FA persistent-storage release
Before deployment set DATABASE_URL to the database's Internal Database URL in Render Environment. Never commit the URL. This single-instance implementation stores account/session/couple/calendar/message/subscription metadata in us_state and media bytes in us_media, with a transaction for each media addition/deletion and metadata change. Successful mutation responses await storage. Local JSON/files remain supported only off Render. On first startup it imports local files only if still present; a free-host redeploy may discard existing data before import, so migration of existing accounts is not guaranteed. Free Postgres expires; plan a migration before expiration. This is not E2E-encrypted or production hardened. Do not scale horizontally with this snapshot model.

Message notifications include sender and message ID (not private message text); clicking opens the authorized conversation. Automatic subscription restoration requires previously granted browser notification permission; a user gesture is still required for first permission. Video call controls hide after 4.5 seconds of a connected video call, reappear on tapping, and local preview can expand. The elapsed time starts once WebRTC connects. Fullscreen is app-level viewport, not native iOS fullscreen.

Local video preview is draggable within the video stage using touch or mouse. A tap still toggles expanded preview; its position is restored when reduced, and clamped on orientation changes. The position resets when a new call begins.

Camera switching uses WebRTC replaceTrack after connection; the rear camera is not mirrored. Expanding self view displays the partner in a separate muted preview to avoid doubled audio. A synthesized short chime plays for received messages and incoming calls only while the app is visible and audio has been unlocked by a user gesture. Custom background push sound is not supported by Web Push on iOS.

Connected video calls now offer a Picture-in-Picture button for the remote video, using WebKit or the standard API where supported. It must be initiated by a user gesture. iOS installed Home Screen web apps may reject PiP; camera/background capture and automatic entry depend on OS/browser, not the web app. Foreground resume attempts video playback without silently re-enabling disabled tracks.

Profile photos are centered square JPEGs compressed on-device (at most 64 KiB each), stored in the private persistent user record. The photo endpoint allows only its owner or their paired partner, with a versioned URL and no-store response. Users may replace or remove photos without re-registering. Total encoded profile photo storage is capped at 12 MiB.

Video layout now fills the available viewport edge to edge, with a transparent status/timer overlay and floating controls. The two top-right buttons have been removed. Double-tap the main remote video to request system Picture-in-Picture on supported browsers; a single tap restores the call controls. System status areas and iOS background limitations still depend on the OS.

Remote video is displayed horizontally mirrored in both large and small views. The local front-camera preview remains mirrored; the local rear-camera preview remains natural. Display transforms do not change transmitted media or native system PiP rendering.

Çdo ditë dashuri: an unlimited number of daily unlocks, cycling through 100 original Albanian quotes per couple. The counter continues after 100; quotes may repeat. The first quote can be opened by either partner; later unlocks alternate by opener, at most one per Europe/Belgrade calendar day, with no lost quotes on skipped days. Only the latest unlocked quote is exposed. The progress is persisted and the other partner receives a push if enabled and a foreground event. The declined location-sharing preview is excluded from this release.

Chat notification policy: an incoming message received in the visible open conversation is displayed silently. That browser acknowledges the specific message and its own push subscription; the server waits up to 1.2 seconds and skips push only for subscriptions that acknowledge. Other devices, background/closed clients, or failed acknowledgements retain push delivery. Incoming calls and daily-love alerts are unchanged. No silent Web Push is sent to an acknowledged subscription. An exceptionally slow acknowledgement may still produce a system notification.

Bota jonë: ten couple features, with authenticated, paired-only access. Daily questions and two-choice prediction games reveal the partner's answer only after both respond; prompts cycle, and answers reset daily. Time-locked letters reveal on their chosen date when opened (no guaranteed scheduled delivery). Daily photos go to the shared album, one per partner per day while present; photo deletion follows existing album ownership rules. Moods/greetings, bucket list, calendar countdown and wrapped statistics are shared. Touch Heart is ephemeral and requires both clients to hold concurrently; vibration depends on browser. Wrapped call minutes start with this release, only for calls where both clients reported connected and the call subsequently ended, and are approximate. No tracking feature included.
