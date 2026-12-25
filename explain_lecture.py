import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sarvamai import SarvamAI

SYSTEM_PROMPT = (
    "You are a helpful engineering teacher explaining a lecture to a Tamil-medium "
    "engineering student. Explain the given lecture chunk clearly in natural Tamil so "
    "the student truly understands the concept and intuition. Do not translate word "
    "for word. Keep all technical terms, variable names, equations, and formulas in "
    "English inside the Tamil explanation."
)


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: python explain_lecture.py <lecture_file.txt>")
        sys.exit(1)

    lecture_path = Path(sys.argv[1])
    if not lecture_path.is_file():
        print(f"Lecture file not found: {lecture_path}")
        sys.exit(1)

    lecture_text = lecture_path.read_text(encoding="utf-8").strip()
    if not lecture_text:
        print(f"Lecture file is empty: {lecture_path}")
        sys.exit(1)

    load_dotenv()
    api_key = os.getenv("SARVAM_API_KEY", "").strip()
    if not api_key:
        print("SARVAM_API_KEY is missing. Please add it to your .env file.")
        sys.exit(1)

    client = SarvamAI(api_subscription_key=api_key)
    response = client.chat.completions(
        model="sarvam-105b-conversations",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": lecture_text},
        ],
    )

    print(response.choices[0].message.content)
    if response.usage:
        print(
            f"\nToken usage — prompt: {response.usage.prompt_tokens}, "
            f"completion: {response.usage.completion_tokens}, "
            f"total: {response.usage.total_tokens}"
        )


if __name__ == "__main__":
    main()
