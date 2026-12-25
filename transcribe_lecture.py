import argparse
import os
import shutil
import subprocess
import sys
import wave
from pathlib import Path

from dotenv import load_dotenv
from sarvamai import SarvamAI

import explain_lecture

MAX_DURATION_SECONDS = 30.0


def get_audio_duration(audio_path: Path) -> float | None:
    if audio_path.suffix.lower() == ".wav":
        try:
            with wave.open(str(audio_path), "rb") as wav_file:
                frames = wav_file.getnframes()
                rate = wav_file.getframerate()
                if rate > 0:
                    return frames / float(rate)
        except wave.Error:
            pass

    ffprobe = shutil.which("ffprobe")
    if ffprobe:
        result = subprocess.run(
            [
                ffprobe,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(audio_path),
            ],
            capture_output=True,
            text=True,
        )
        if result.returncode == 0 and result.stdout.strip():
            try:
                return float(result.stdout.strip())
            except ValueError:
                return None

    return None


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Transcribe a short audio lecture with Sarvam Saaras."
    )
    parser.add_argument("audio_file", help="Path to the audio file (<= 30 seconds)")
    parser.add_argument(
        "--explain",
        action="store_true",
        help="Send the transcript to explain_lecture for a Tamil explanation",
    )
    args = parser.parse_args()

    audio_path = Path(args.audio_file)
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

    if args.explain and transcript:
        print()
        explain_lecture.explain_text(transcript, api_key)


if __name__ == "__main__":
    main()
