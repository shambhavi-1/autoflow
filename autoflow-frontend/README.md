# AutoFlow Frontend

Animated React frontend for the AutoFlow backend.

## Features

- login and registration flow
- natural-language automation composer
- responsive dashboard with search
- proof panel with live streaming logs
- status controls for run, pause, resume, delete, and modify
- custom visual system with gradients, glass panels, and motion

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` if you want to change the API URL.

3. Start the development server:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
```

## Environment

- `VITE_API_BASE_URL`: backend base URL, defaults to `http://127.0.0.1:8000`

## Notes

- The frontend expects the FastAPI backend in `../autoflow-backend` to be running.
- Live log streaming uses `fetch` streaming instead of `EventSource` so JWT auth works with the backend.
- For Telegram reminder runs, configure `TELEGRAM_BOT_TOKEN` in the backend and include `telegram_chat_id` in your reminder CSV.
