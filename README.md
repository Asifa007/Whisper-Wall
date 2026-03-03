<<<<<<< HEAD
# 🌌 WhisperWall – Galaxy of Emotions

Anonymous notes appear as glowing stars in a hyper-realistic Milky Way galaxy.

## Quick Start
```bash
npm run setup     # installs backend dependencies
npm start         # starts server → http://localhost:3000
```

## Folder Structure
```
WhisperWall/
├── package.json
├── .gitignore
├── README.md
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── .env.example
│   ├── config/
│   │   └── db.js
│   ├── database/
│   │   └── schema.js
│   ├── routes/
│   │   ├── notes.js
│   │   └── reactions.js
│   ├── controllers/
│   │   ├── notesController.js
│   │   └── reactionsController.js
│   └── utils/
│       ├── moodAnalyzer.js
│       └── scheduler.js
└── frontend/
    ├── index.html
    ├── styles/
    │   ├── styles.css
    │   └── components.css
    ├── src/
    │   ├── main.js
    │   ├── state.js
    │   ├── galaxy.js
    │   ├── stars.js
    │   ├── shootingStar.js
    │   ├── moodBackground.js
    │   ├── voiceInput.js
    │   ├── api.js
    │   ├── wsClient.js
    │   └── ui.js
    ├── components/
    │   └── starTooltip.js
    └── assets/
        ├── textures/
        └── icons/
```

## API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/notes` | Fetch all active notes |
| POST | `/api/notes` | Post a new note `{content, mood}` |
| POST | `/api/reactions/:id` | Add reaction orb |
| DELETE | `/api/notes/expired` | Purge 24h-old notes |
| GET | `/api/health` | Server health check |

## Moods
`happy` · `sad` · `love` · `motivational`
=======
# Whisper-Wall
WhisperWall is a fullstack, real-time galaxy-themed web app where anonymous notes appear as glowing stars in an evolving emotional universe. Users can post via text or voice, react with orbiting light orbs, and watch messages fade away after 24 hours.
>>>>>>> 7c855d80d8a50e6d3dca0f4918ca6c309201baa7
