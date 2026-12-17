Narration audio goes here, named after each screen:

  intro.mp3
  m0.mp3
  m1.mp3
  m2.mp3
  m3.mp3
  m4.mp3
  s1.mp3
  r1.mp3
  cp1.mp3
  cp2.mp3
  cp3.mp3
  cp4.mp3
  cp5.mp3
  a1.mp3
  results.mp3
  sources.mp3

Answer audio, if you record it, is named <screen>-q<n>.mp3,
for example m1-q1.mp3.

Run generate_audio.py to produce all of these from narration.json
and questions.json using an OpenAI TTS voice.

Any file that is missing simply means no player appears on that
screen. The transcript is always shown, so the course is complete
with no audio at all.
