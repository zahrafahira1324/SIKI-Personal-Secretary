"""Optional local Ollama client with automatic fallback to keyword search."""

import os
from typing import Optional
import httpx

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
OLLAMA_CHAT_MODEL = os.getenv("OLLAMA_CHAT_MODEL", "llama3.2")
OLLAMA_EMBED_MODEL = os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text")


def check_ollama_status(timeout: float = 1.5) -> dict:
    """Return Ollama reachability and configured model names without throwing."""
    try:
        with httpx.Client(timeout=timeout) as client:
            resp = client.get(f"{OLLAMA_BASE_URL}/api/tags")
            if resp.status_code == 200:
                models = [m.get("name") for m in resp.json().get("models", []) if m.get("name")]
                return {
                    "ollama_available": True,
                    "base_url": OLLAMA_BASE_URL,
                    "chat_model": OLLAMA_CHAT_MODEL,
                    "embed_model": OLLAMA_EMBED_MODEL,
                    "installed_models": models,
                    "fallback_mode": "keyword_search",
                }
    except Exception:
        pass
    return {
        "ollama_available": False,
        "base_url": OLLAMA_BASE_URL,
        "chat_model": OLLAMA_CHAT_MODEL,
        "embed_model": OLLAMA_EMBED_MODEL,
        "installed_models": [],
        "fallback_mode": "keyword_search",
    }


def generate_chat_reply(prompt: str, context_blocks: list[str], mascot_name: str, personality: str) -> Optional[str]:
    """Call local Ollama /api/generate if reachable; return None to trigger keyword fallback."""
    context_text = "\n\n".join(context_blocks[:4]) if context_blocks else "No matching records."
    system_prompt = (
        f"You are {mascot_name}, SIKI Personal Secretary ({personality} personality). "
        "Answer concisely in Indonesian or English matching the user, grounded ONLY in the provided SIKI records. "
        "Do not invent facts."
    )
    full_prompt = f"{system_prompt}\n\nContext:\n{context_text}\n\nUser: {prompt}\nAssistant:"
    try:
        with httpx.Client(timeout=4.0) as client:
            resp = client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={"model": OLLAMA_CHAT_MODEL, "prompt": full_prompt, "stream": False},
            )
            if resp.status_code == 200:
                text = (resp.json().get("response") or "").strip()
                if text:
                    return text
    except Exception:
        return None
    return None


def embed_text(text_input: str, timeout: float = 3.0) -> Optional[list[float]]:
    """Generate a 768-dim embedding via local Ollama /api/embeddings; return None if offline."""
    try:
        with httpx.Client(timeout=timeout) as client:
            resp = client.post(
                f"{OLLAMA_BASE_URL}/api/embeddings",
                json={"model": OLLAMA_EMBED_MODEL, "prompt": text_input[:4000]},
            )
            if resp.status_code == 200:
                vec = resp.json().get("embedding")
                if isinstance(vec, list) and len(vec) == 768:
                    return vec
    except Exception:
        return None
    return None
