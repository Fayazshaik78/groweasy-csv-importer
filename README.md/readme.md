# AI-Powered CSV Importer - GrowEasy Assignment

A full-stack application built for the GrowEasy Software Developer assessment. It allows users to upload any messy CSV layout and intelligently standardizes it into target CRM schemas using Google Gemini AI.

## 🚀 Features
- **Frontend:** Next.js, React Hooks, PapaParse client-side parsing, customized dark animations.
- **Backend:** Node.js, Express, TypeScript, `@google/genai` integration.
- **Data Integrity:** Strict rule-based pre-filtering to handle skipped empty leads.

## 🛠️ Setup Instructions

### Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Run the development server: `npx tsx watch server.ts`

### Frontend Setup
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the application dashboard: `npm run dev`
4. Open your browser to `http://localhost:3000`