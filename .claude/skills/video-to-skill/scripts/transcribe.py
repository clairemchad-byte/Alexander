"""Write a timestamped transcript, trying faster-whisper first and then Gemini.

Usage: transcribe.py <video> <audio.wav> <out.txt> [source-url]
Exits non-zero if no backend worked.
"""
import base64
import json
import os
import sys
import urllib.request

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
INLINE_LIMIT = 19 * 1024 * 1024  # Gemini's inline request limit is 20 MB


def whisper(audio):
    from faster_whisper import WhisperModel

    model = WhisperModel(os.environ.get("WHISPER_MODEL", "base"), compute_type="int8")
    segments, _ = model.transcribe(audio)
    return "\n".join(f"[{int(s.start) // 60:02d}:{int(s.start) % 60:02d}] {s.text.strip()}" for s in segments)


def gemini(video, url):
    key = os.environ["GEMINI_API_KEY"]
    if url and ("youtube.com" in url or "youtu.be" in url):
        media = {"file_data": {"file_uri": url}}
    elif os.path.getsize(video) <= INLINE_LIMIT:
        with open(video, "rb") as f:
            media = {"inline_data": {"mime_type": "video/mp4", "data": base64.b64encode(f.read()).decode()}}
    else:
        raise RuntimeError("video too large to send inline")
    prompt = (
        "Transcribe everything spoken in this video verbatim, one line per sentence, "
        "each prefixed with its [MM:SS] timestamp. Then, under a heading 'ON-SCREEN TEXT', "
        "list every piece of on-screen text (captions, code, commands, UI labels) with its [MM:SS]."
    )
    body = {"contents": [{"parts": [media, {"text": prompt}]}]}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    with urllib.request.urlopen(req, timeout=300) as r:
        data = json.load(r)
    return data["candidates"][0]["content"]["parts"][0]["text"]


def main():
    video, audio, out = sys.argv[1:4]
    url = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4].startswith("http") else None
    backends = []
    if os.path.exists(audio):
        backends.append(("faster-whisper", lambda: whisper(audio)))
    if os.environ.get("GEMINI_API_KEY"):
        backends.append(("gemini", lambda: gemini(video, url)))
    for name, run in backends:
        try:
            text = run()
        except Exception as e:  # try the next backend
            print(f"{name} failed: {str(e).splitlines()[-1] if str(e) else type(e).__name__}", file=sys.stderr)
            continue
        if text.strip():
            with open(out, "w") as f:
                f.write(f"# backend: {name}\n{text}\n")
            return 0
    return 1


if __name__ == "__main__":
    sys.exit(main())
