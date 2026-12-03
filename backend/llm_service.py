
import json
import os
import httpx

from fastapi import HTTPException

OLLAMA_BASE = os.getenv(
    "OLLAMA_URL", "http://localhost:11434"
).rstrip("/")

MODEL_NAME = os.getenv("OLLAMA_MODEL", "llama3:latest")

CONTENT_TYPES = {
    "professional_meeting",
    "casual_conversation",
    "interview",
    "lecture_presentation",
    "podcast_discussion",
    "other",
    "unclear_audio",
}


async def _generate(prompt: str) -> str:
    """Generate a response using the configured Ollama model."""
    try:
        async with httpx.AsyncClient(timeout=600.0) as client:
            response = await client.post(
                f"{OLLAMA_BASE}/api/generate",
                json={
                    "model": MODEL_NAME,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json",
                    "options": {
                        "temperature": 0.1
                    }
                }
            )

            response.raise_for_status()
            result = response.json()

            return result["response"]

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Ollama. Start Ollama and check the configured model."
        ) from exc

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail="Ollama returned an error. Check the model name and Ollama logs."
        ) from exc

    except (KeyError, ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Ollama returned an unreadable response."
        ) from exc


def _parse_json(raw: str) -> dict:
    try:
        data = json.loads(raw)

        if not isinstance(data, dict):
            raise ValueError("Expected a JSON object")

        return data

    except (json.JSONDecodeError, TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail="The AI returned invalid JSON. Please retry."
        ) from exc


async def detect_content_type(transcript: str) -> dict:
    """Identify the main purpose and nature of the recording."""

    prompt = f"""
You are RYU, an audio and video content classification system.

Classify the recording using ONLY the supplied transcript.

Choose exactly one content_type from this list:

professional_meeting
casual_conversation
interview
lecture_presentation
podcast_discussion
other
unclear_audio

Classification guidance:

- professional_meeting: workplace meetings, planning, project discussions,
  business discussions, team updates and formal work conversations.
- casual_conversation: informal chats, friends talking, comedy,
  entertainment, personal stories and everyday conversations.
- interview: one or more people asking and answering interview-style questions.
- lecture_presentation: teaching, training, educational explanations
  or presentations.
- podcast_discussion: podcast-style discussion, commentary or panel conversation.
- other: content that does not fit the categories above.
- unclear_audio: transcript is too corrupted, incomplete or unintelligible
  to reliably identify the content.

A recording does not become a professional meeting merely because
multiple people are speaking.

Return valid JSON with exactly these keys:

{{
  "content_type": "one allowed category",
  "confidence": "high, medium, or low",
  "explanation": "Brief explanation of why this category fits",
  "language": "Main language or languages detected"
}}

Do not invent information.

TRANSCRIPT:
{transcript}
"""

    data = _parse_json(await _generate(prompt))

    content_type = str(data.get("content_type", "other")).lower().strip()

    if content_type not in CONTENT_TYPES:
        content_type = "other"

    confidence = str(data.get("confidence", "low")).lower().strip()

    if confidence not in {"high", "medium", "low"}:
        confidence = "low"

    return {
        "content_type": content_type,
        "confidence": confidence,
        "explanation": str(
            data.get("explanation", "Content classified from the transcript.")
        ),
        "language": str(data.get("language", "Unknown"))
    }


async def analyze_transcript(transcript: str) -> dict:
    """
    Detect the content type first, then generate an analysis
    appropriate to that content type.
    """

    if not transcript or len(transcript.strip()) < 10:
        raise HTTPException(
            status_code=422,
            detail="Transcript is too short to analyze."
        )

    # Stage 1: Detect the recording type.
    classification = await detect_content_type(transcript)

    content_type = classification["content_type"]

    # Stage 2: Give instructions based on the detected type.
    type_instructions = {
        "professional_meeting": """
Analyze this as a professional meeting.

Generate:
- A concise meeting summary.
- Important discussion points.
- Explicit decisions made.
- Action items with owners and deadlines only when stated.
- Meeting purpose and outcome.

Do not invent decisions, tasks, owners or deadlines.
""",

        "casual_conversation": """
Analyze this as an informal conversation.

Generate:
- A natural explanation of what people discussed.
- Main topics and personal or social themes.
- Important events, plans or opinions mentioned.
- Relevant conversational highlights.

Do not force a business-meeting structure onto casual dialogue.
Do not invent professional decisions or action items.
""",

        "interview": """
Analyze this as an interview.

Generate:
- An overview of the interview.
- Main questions asked.
- Important answers and insights.
- Key subjects discussed.
- Notable conclusions, if explicitly supported.

Do not invent the identities of speakers.
""",

        "lecture_presentation": """
Analyze this as a lecture or presentation.

Generate:
- A structured explanation of the subject.
- Main topics and concepts.
- Important facts and examples.
- Learning points and conclusions.

Organize the key points in a useful learning sequence.
""",

        "podcast_discussion": """
Analyze this as a podcast or panel discussion.

Generate:
- An overview of the discussion.
- Main themes and topics.
- Important opinions and arguments.
- Notable examples and takeaways.
- Conclusions, if explicitly stated.

Do not invent speaker identities.
""",

        "other": """
Explain the actual content of this recording.
Identify its main topics, important information and notable takeaways.
Do not assume it is a professional meeting.
""",

        "unclear_audio": """
Explain that the transcript is too unclear for reliable analysis.
Identify only the limited information that can be understood.
Do not guess missing words, events or conclusions.
"""
    }

    instructions = type_instructions[content_type]

    prompt = f"""
You are RYU, an intelligent content explanation and analysis assistant.

The recording has already been classified as:
{content_type}

Classification explanation:
{classification["explanation"]}

Your task is to explain the recording according to its actual content type.

TYPE-SPECIFIC INSTRUCTIONS:
{instructions}

GENERAL RULES:
1. Use only information supported by the transcript.
2. Do not invent facts, names, events, decisions or deadlines.
3. Use the same language as the transcript where practical.
4. Make the explanation clear, structured and useful.
5. Use empty arrays when information is not present.
6. Action items must be genuine tasks explicitly assigned or committed to.
7. For casual conversations, interviews, lectures and podcasts,
   do not create artificial professional action items.
8. If audio transcription is unclear, mention this limitation.

Return valid JSON with exactly these keys:

{{
  "summary": "A clear explanation of the recording",
  "key_points": [],
  "decisions": [],
  "action_items": [
    {{
      "task": "Explicitly assigned task",
      "owner": null,
      "deadline": null,
      "priority": "unknown",
      "evidence": "Supporting transcript excerpt"
    }}
  ]
}}

For content types other than professional_meeting,
decisions and action_items should normally be empty unless
the transcript clearly contains genuine decisions or commitments.

TRANSCRIPT:
{transcript}
"""

    data = _parse_json(await _generate(prompt))

    summary = data.get("summary", "")
    key_points = data.get("key_points", [])
    decisions = data.get("decisions", [])
    action_items = data.get("action_items", [])

    if not isinstance(key_points, list):
        key_points = []

    if not isinstance(decisions, list):
        decisions = []

    if not isinstance(action_items, list):
        action_items = []

    # Validate and normalize action items.
    valid_tasks = []

    for item in action_items:
        if not isinstance(item, dict):
            continue

        task = item.get("task")

        if not isinstance(task, str) or not task.strip():
            continue

        priority = str(item.get("priority", "unknown")).lower()

        if priority not in {"high", "medium", "low", "unknown"}:
            priority = "unknown"

        valid_tasks.append({
            "task": task.strip(),
            "owner": item.get("owner"),
            "deadline": item.get("deadline"),
            "priority": priority,
            "evidence": str(item.get("evidence", ""))
        })

    return {
        "content_type": content_type,
        "content_type_explanation": classification["explanation"],
        "classification_confidence": classification["confidence"],
        "detected_language": classification["language"],
        "summary": str(summary),
        "key_points": key_points,
        "decisions": decisions,
        "action_items": valid_tasks
    }


async def answer_transcript_question(
    transcript: str,
    question: str
) -> dict:
    """Answer questions using only the supplied transcript."""

    prompt = f"""
Answer the user's question using only the transcript below.

If the answer is not present, clearly say that the transcript
does not provide enough information.

Do not invent details.

Return valid JSON exactly:

{{
  "answer": "Your answer",
  "evidence": ["Short exact transcript excerpts"]
}}

TRANSCRIPT:
{transcript}

QUESTION:
{question}
"""

    result = _parse_json(await _generate(prompt))

    result.setdefault("answer", "The transcript does not provide enough information.")
    result.setdefault("evidence", [])

    if not isinstance(result["evidence"], list):
        result["evidence"] = []

    return result
