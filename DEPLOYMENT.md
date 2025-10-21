# Plot Gen - Deployment Guide

## Architecture
- **Frontend + Backend**: Both deployed to Vercel together
- **Backend**: FastAPI (runs as Vercel serverless function)
- **Frontend**: Next.js

## Deploying to Vercel (All-in-One)

### Prerequisites
1. Push your code to GitHub
2. Have a Vercel account at [vercel.com](https://vercel.com)
3. Have your OpenAI API key ready

### Deployment Steps

1. **Import your GitHub repo to Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your repository
   
2. **Add Environment Variables** in Vercel dashboard:
   ```
   OPENAI_API_KEY=your_openai_key_here
   ```

3. **Deploy!**
   - Vercel will automatically detect Next.js and FastAPI
   - Both frontend and backend deploy together
   - Your app will be live at `https://your-app.vercel.app`

### How It Works

- `vercel.json` tells Vercel to deploy the FastAPI backend
- Frontend makes requests to `/api` which routes to your FastAPI app
- Both run on the same domain (no CORS issues)

## Local Development

1. Start both servers:
   ```bash
   npm run dev:all
   ```
   This runs:
   - Frontend on http://localhost:3000
   - Backend on http://localhost:8000

2. Visit http://localhost:3000

## Files Configuration

### vercel.json
Tells Vercel how to deploy your FastAPI backend alongside Next.js.

### api/index.py
Your FastAPI application - Vercel will run this as a serverless function.

### Environment Variables

**Production (Vercel Dashboard)**:
```bash
OPENAI_API_KEY=your_key_here
```

**Local (.env)**:
```bash
OPENAI_API_KEY=your_key_here
```

## Important Notes

- ⚠️ **SSE Streaming**: Vercel serverless functions have a 60-second timeout on Hobby plan
- If responses take longer than 60s, consider upgrading to Pro plan
- Both frontend and backend deploy together - no separate backend deployment needed!

