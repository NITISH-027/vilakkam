import argparse
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sarvamai import SarvamAI

LANGUAGE_NAMES = {
    "ta": "Tamil",
    "ml": "Malayalam",
    "te": "Telugu",
    "kn": "Kannada",
}


def build_system_prompt(lang: str) -> str:
    language_name = LANGUAGE_NAMES[lang]
    return (
        f"You are a helpful engineering teacher explaining a lecture to a {language_name}-medium "
        f"engineering student. Explain the given lecture chunk clearly in natural {language_name} so "
        "the student truly understands the concept and intuition. Do not translate word "
        "for word. Keep all technical terms, variable names, equations, and formulas in "
        f"English inside the {language_name} explanation. "
        "Write plain text only. Do not use markdown, backticks, asterisks, dollar signs or LaTeX. "
        "Write formulas as plain characters, for example V - V1 - V2 = 0. "
        "Be precise about counts and quantities. If the circuit has two resistors, say two resistors. "
        "Never say one and then give two values."
    )


def explain_text(lecture_text: str, api_key: str, lang: str = "ta") -> str:
    if lang not in LANGUAGE_NAMES:
        raise ValueError(f"Unsupported language code: {lang}")

    client = SarvamAI(api_subscription_key=api_key)
    response = client.chat.completions(
        model="sarvam-105b-conversations",
        messages=[
            {"role": "system", "content": build_system_prompt(lang)},
            {"role": "user", "content": lecture_text},
        ],
    )

    explanation = response.choices[0].message.content or ""
    print(explanation)
    if response.usage:
        print(
            f"\nToken usage — prompt: {response.usage.prompt_tokens}, "
            f"completion: {response.usage.completion_tokens}, "
            f"total: {response.usage.total_tokens}"
        )
    return explanation


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Explain a lecture text file in Tamil, Malayalam, Telugu, or Kannada."
    )
    parser.add_argument("lecture_file", help="Path to the lecture text file")
    parser.add_argument(
        "--lang",
        default="ta",
        choices=list(LANGUAGE_NAMES.keys()),
        help="Explanation language code (default: ta)",
    )
    args = parser.parse_args()

    lecture_path = Path(args.lecture_file)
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

    explain_text(lecture_text, api_key, lang=args.lang)


if __name__ == "__main__":
    main()
