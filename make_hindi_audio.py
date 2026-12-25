import base64
import os
import sys

from dotenv import load_dotenv
from sarvamai import SarvamAI

HINDI_LECTURE = (
    "आज हम Kirchhoff का Voltage Law पढ़ेंगे। "
    "ये law कहता है कि किसी भी closed loop में सारे voltage drops का "
    "algebraic sum zero होता है। अगर loop में बैटरी का voltage V है, "
    "और resistor पर drop V1 और V2 है, तो V minus V1 minus V2 बराबर zero। "
    "Direction बहुत important है, तो ध्यान रखो।"
)


def main() -> None:
    out_path = sys.argv[1] if len(sys.argv) > 1 else "hindi.wav"

    load_dotenv()
    api_key = os.getenv("SARVAM_API_KEY", "").strip()
    if not api_key:
        print("SARVAM_API_KEY is missing. Please add it to your .env file.")
        sys.exit(1)

    client = SarvamAI(api_subscription_key=api_key)
    params = {
        "text": HINDI_LECTURE,
        "model": "bulbul:v4-flash",
        "speaker": "aparna_hi_customer",
        "enable_preprocessing": True,
    }
    try:
        response = client.text_to_speech.convert(language_code="hi-IN", **params)
    except TypeError:
        response = client.text_to_speech.convert(target_language_code="hi-IN", **params)

    audio_b64 = response.audios[0] if hasattr(response, "audios") else response["audios"][0]
    with open(out_path, "wb") as handle:
        handle.write(base64.b64decode(audio_b64))
    print(f"Saved Hindi lecture audio to {out_path}")


if __name__ == "__main__":
    main()
