# Security policy

## Reporting a concern

Please do not publish sensitive vulnerability details in a public issue. Contact the repository owner privately through GitHub's security advisory feature, if enabled, or ask the owner to enable private vulnerability reporting.

## Project notes

- The game loads Three.js and PeerJS from third-party CDNs.
- Multiplayer uses PeerJS/WebRTC services and sends player names, movement state, and chat to other players in the room.
- Game progress and settings are stored in browser `localStorage`.
- Do not enter passwords, addresses, or other sensitive personal information into multiplayer chat.
