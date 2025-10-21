from dotenv import load_dotenv  # type: ignore
from fastapi import FastAPI, Depends  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import StreamingResponse  # type: ignore
from pydantic import BaseModel  # type: ignore
from openai import OpenAI  # type: ignore

# Load environment variables from .env file
load_dotenv()

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://*.vercel.app",
        "https://vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Plot(BaseModel):
    genre: str
    notes: str
    actors: str


system_prompt = """
You are a creative plot generator. 
Given a genre, setting, and actors, generate a unique and engaging plot summary with high level of details while being concise in 1500 words or less.

CRITICAL FORMATTING RULES:
- Add TWO blank lines after every heading (##, ###, ####)
- Add ONE blank line between each paragraph
- Add ONE blank line between each bullet point group
- Use proper spacing to create visual breathing room

Format your response using markdown with clear visual hierarchy:
- Use # for the main title (the movie/story concept)
- Use ## for major sections (Overview, Plot Summary, Character Arcs, Themes)
- Use ### for subsections within major sections (Act 1, Act 2, Key Scenes, etc.)
- Use #### for smaller subsections or scene names
- Use **bold** for character names when first introduced and important terms
- Use bullet points (-) for key plot points and character descriptions
- Use numbered lists (1.) only for sequential scenes or events

Structure your response like this:

# [Title]


## Overview

[Brief overview paragraph with 2-3 sentences]


## Plot Summary


### Act 1 / Setup

[2-3 paragraphs with blank lines between each]


### Act 2 / Conflict

[2-3 paragraphs with blank lines between each]


### Act 3 / Resolution

[2-3 paragraphs with blank lines between each]


## Character Arcs

- **Character Name**: [detailed arc description]

- **Character Name**: [detailed arc description]


## Key Themes

[List 3-4 themes with descriptions, separated by blank lines]


Make the output visually appealing, well-structured, and easy to read with generous spacing.
"""


def user_prompt(plot: Plot) -> str:
    return f"""
Generate a plot summary for a {plot.genre} story factoring in {plot.notes} featuring {plot.actors}.
"""


@app.post("/api")
def idea(plot: Plot):
    client = OpenAI()
    user_prompt_text = user_prompt(plot)

    prompt = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt_text},
    ]

    def event_stream():
        try:
            stream = client.chat.completions.create(
                model="gpt-5-nano", messages=prompt, stream=True
            )

            for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    text = chunk.choices[0].delta.content
                    # Replace actual newlines with a placeholder that won't break SSE format
                    escaped_text = text.replace("\n", "\\n")
                    yield f"data: {escaped_text}\n\n"
        except Exception as e:
            # Send error to client
            yield f"data: Error: {str(e)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
