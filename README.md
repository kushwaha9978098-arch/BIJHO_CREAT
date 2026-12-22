# BIJHO CREATE AI — Phase 1

Phase 1 includes:
- Project foundation
- Responsive homepage
- Premium dashboard
- Sidebar and page navigation
- Gemini API connection through a private Node.js backend
- AI chat with short in-session conversation context

## Requirements
- Node.js 22 or newer
- Gemini API key from Google AI Studio

## Run locally
1. Extract this project folder.
2. Open the folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your API key in `.env` as `GEMINI_API_KEY=...`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

Do not share your `.env` file or commit it to GitHub. The `.gitignore` already excludes it.

## Deploy on Render
Create a **Web Service** from this GitHub repository:
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Add environment variable `GEMINI_API_KEY` in Render's Environment settings.
- Optional: add `GEMINI_MODEL` if you need to select another model available to your API key.

The Node server serves both the frontend and `/api/chat`, so this starter can be deployed as one Render Web Service. Do not put the Gemini key in HTML, JavaScript, or a public repository.

## Current scope
AI Chat is connected. Writer, Image, Code, Translator and Summarizer cards are placeholders for Phase 2. Login, database-backed history and saved content are planned for Phase 3.
