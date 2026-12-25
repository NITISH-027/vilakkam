# Vilakkam

A Hindi lecture turned into a Tamil teacher you can interrupt.

## ✅ What works today

Hindi lecture audio (`.wav` or other formats up to 30 seconds) goes in, [Sarvam Saaras](transcribe_lecture.py) (`saaras:v4`) transcribes it and automatically detects `hi-IN`, and [Sarvam `sarvam-105b-conversations`](explain_lecture.py) explains the concept in Tamil, Malayalam, Telugu, and Kannada with technical terms and formulas kept in English.

## 🎙️ Real output

From running `.\.venv\Scripts\python.exe transcribe_lecture.py hindi.wav --explain`:

**Hindi transcript (`hi-IN`, 21.28s)**

```text
आज हम किरचॉफ का वोल्टेज लॉ पढ़ेंगे। यह लॉ कहता है कि किसी भी क्लोज्ड लूप में सारे वोल्टेज ड्रॉप्स का एल्जेब्राइक सम ज़ीरो होता है। अगर लूप में बैटरी का वोल्टेज वी है और रेज़िस्टर पर ड्रॉप वी1 और वी2 है, तो वी - वी1 - वी2 = 0। डायरेक्शन बहुत इम्पोर्टेन्ट है, तो ध्यान रखो।
```

**Tamil explanation (`prompt: 234, completion: 226, total: 460` tokens)**

```text
இன்னைக்கு நாம Kirchhoff's Voltage Law பத்தி பாக்க போறோம். இந்த rule என்ன சொல்லுதுன்னா, எந்த ஒரு closed loop உள்ளயும் எல்லா voltage drops ஓட algebraic sum zero ஆக இருக்கும். 

அதாவது, ஒரு closed loop எடுத்துக்கிட்டா, அந்த loop சுத்தி நாம அளக்குற எல்லா voltages ஓட மொத்தமும் zero ஆகணும். 

இப்போ ஒரு simple circuit எடுத்துக்கலாம். அந்த loop உள்ள ஒரு battery இருக்கு, அதோட voltage V. அதே loop உள்ள ரெண்டு resistors இருக்குன்னு வெச்சுப்போம். அந்த ரெண்டு resistors மேலயும் நடக்குற voltage drops முறையே V1 மற்றும் V2 அப்படின்னு வெச்சுப்போம். 

அப்போ இந்த equation படி பார்த்தா, V - V1 - V2 = 0 அப்படின்னு வரும். 

இங்க direction ரொம்ப முக்கியமான விஷயம். நீங்க loop சுத்தி எந்த திசையில அளக்குறீங்களோ, அந்த திசைக்கு ஏத்த மாதிரி signs மாத்தி எழுதணும். அதனால இந்த law use பண்ணும்போது direction மேல கண்டிப்பா கவனம் செலுத்துங்க. அப்போதான் சரியான விடை கிடைக்கும்.
```

## 📜 Scripts

- [`hello_sarvam.py`](hello_sarvam.py) — loads `SARVAM_API_KEY` from `.env`, sends a greeting prompt to `sarvam-105b-conversations`, and prints the reply and model name.
- [`explain_lecture.py`](explain_lecture.py) — reads a plain text lecture file, calls `sarvam-105b-conversations` to explain the concept in Tamil with technical terms in English, and prints the explanation and token usage.
- [`transcribe_lecture.py`](transcribe_lecture.py) — checks audio duration (up to 30 seconds), transcribes the audio with `saaras:v4` and automatic language detection, prints the transcript, language, and duration, and passes the transcript to [`explain_lecture.py`](explain_lecture.py) when `--explain` is used.
- [`explain_all.py`](explain_all.py) — transcribes an audio lecture once with `saaras:v4`, then explains it in Tamil, Malayalam, Telugu, and Kannada and saves each explanation to `explain_ta.txt`, `explain_ml.txt`, `explain_te.txt`, and `explain_kn.txt`.
- [`make_hindi_audio.py`](make_hindi_audio.py) — generates a sample Hindi Kirchhoff's Voltage Law lecture audio file (`hindi.wav`) using `bulbul:v4-flash`.

## ⚙️ Setup

1. Create a virtual environment:
   ```powershell
   python -m venv .venv
   ```
2. Install dependencies:
   ```powershell
   .\.venv\Scripts\python.exe -m pip install sarvamai python-dotenv
   ```
3. Add your Sarvam API key to [`.env`](.env):
   ```text
   SARVAM_API_KEY=your_api_key_here
   ```
4. Generate the sample Hindi audio and run the full pipeline:
   ```powershell
   .\.venv\Scripts\python.exe make_hindi_audio.py hindi.wav
   .\.venv\Scripts\python.exe transcribe_lecture.py hindi.wav --explain
   ```

## 🧠 Sarvam models used

- **`saaras:v4`** — speech-to-text transcription with automatic language detection in [`transcribe_lecture.py`](transcribe_lecture.py).
- **`sarvam-105b-conversations`** — Tamil concept explanation (and smoke test) in [`explain_lecture.py`](explain_lecture.py) and [`hello_sarvam.py`](hello_sarvam.py).
- **`bulbul:v4-flash`** — Hindi lecture audio generation in [`make_hindi_audio.py`](make_hindi_audio.py).

## 🚀 What is next

- A **live link** to try Vilakkam directly
- A **demo video** walking through the Hindi-to-Tamil flow
