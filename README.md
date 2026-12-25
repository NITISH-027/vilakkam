# Vilakkam

A Hindi lecture turned into a Tamil teacher you can interrupt.

## Setup

1. Create a virtual environment:
   ```powershell
   python -m venv .venv
   ```
2. Install dependencies:
   ```powershell
   .\.venv\Scripts\python.exe -m pip install sarvamai python-dotenv
   ```
3. Paste your Sarvam API key into `.env`:
   ```
   SARVAM_API_KEY=your_api_key_here
   ```

## Run

```powershell
.\.venv\Scripts\python.exe hello_sarvam.py
```
