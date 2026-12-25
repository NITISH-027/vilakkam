import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sarvamai import SarvamAI

import explain_lecture
from transcribe_lecture import MAX_DURATION_SECONDS, get_audio_duration


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: python explain_all.py <audio_file>")
        sys.exit(1)

    audio_path = Path(sys.argv[1])
    if not audio_path.is_file():
        print(f"Audio file not found: {audio_path}")
        sys.exit(1)

    load_dotenv()
    api_key = os.getenv("SARVAM_API_KEY", "").strip()
    if not api_key:
        print("SARVAM_API_KEY is missing. Please add it to your .env file.")
        sys.exit(1)

    duration = get_audio_duration(audio_path)
    if duration is None:
        print(f"Could not determine audio duration for: {audio_path}")
        sys.exit(1)

    if duration > MAX_DURATION_SECONDS:
        print(
            f"Audio file is {duration:.2f}s long, which exceeds the 30 second limit."
        )
        sys.exit(1)

    client = SarvamAI(api_subscription_key=api_key)
    with audio_path.open("rb") as audio_file:
        response = client.speech_to_text.transcribe(
            file=audio_file,
            model="saaras:v4",
            mode="transcribe",
            language_code="unknown",
        )

    transcript = (response.transcript or "").strip()
    print(transcript)
    print(f"Detected language: {response.language_code}")
    print(f"Audio duration: {duration:.2f}s")

    for lang, name in explain_lecture.LANGUAGE_NAMES.items():
        print(f"\n=== {name} ({lang}) ===")
        explanation = explain_lecture.explain_text(transcript, api_key, lang=lang)
        Path(f"explain_{lang}.txt").write_text(explanation, encoding="utf-8")


if __name__ == "__main__":
    main()
