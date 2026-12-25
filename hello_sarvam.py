import os
import sys

from dotenv import load_dotenv
from sarvamai import SarvamAI


def main() -> None:
    load_dotenv()
    api_key = os.getenv("SARVAM_API_KEY", "").strip()
    if not api_key:
        print("SARVAM_API_KEY is missing. Please add it to your .env file.")
        sys.exit(1)

    client = SarvamAI(api_subscription_key=api_key)
    response = client.chat.completions(
        model="sarvam-105b-conversations",
        messages=[
            {
                "role": "user",
                "content": "Say hello in Tamil and then in English, one line each",
            }
        ],
    )

    print(response.choices[0].message.content)
    print(f"Model: {response.model}")


if __name__ == "__main__":
    main()
