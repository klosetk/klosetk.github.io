# Voice setup

Generates the narration audio for the training from an OpenAI voice.
Everything needed lives in this folder. Output goes to `../audio/`, which
is the folder the training already serves.

## One-time setup

```powershell
pip install openai
$env:OPENAI_API_KEY = "sk-..."
```

Get the key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

## Dry run

```powershell
python generate_audio.py --dry-run
```

Shows the 49 clips the script plans to generate. No charges.

## Generate

```powershell
python generate_audio.py --voice nova
```

Built-in voices to try: `nova` (warm, default), `shimmer` (warmer still),
`onyx` (deeper), `echo` (serious), `alloy` (neutral).

If you built a custom voice in the OpenAI API dashboard, pass its ID:

```powershell
python generate_audio.py --voice voice_abc123...
```

A ChatGPT custom voice is a different product and isn't callable from the
API — use a built-in instead.

Roughly $0.30 for the full course on `gpt-4o-mini-tts`.

## Publish

```powershell
cd ..
git add audio
git commit -m "Add narration audio"
git push
```

## Useful flags

- `--only intro,m1,m2` — generate just those screens (useful to A/B voices)
- `--force` — regenerate files that already exist
- `--no-questions` — skip the "I have a question" FAQ answers
