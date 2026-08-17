import os
import sys
import asyncio

# Reconfigure console output to UTF-8 to prevent charmap encoding errors on Windows
if sys.stdout:
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr:
    sys.stderr.reconfigure(encoding='utf-8')
import subprocess

# Ensure edge-tts is installed
try:
    import edge_tts
except ImportError:
    print("edge-tts is not installed. Installing it now...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "edge-tts"])
    import edge_tts

# Voice to use: Salma (Female Egyptian) is very warm and suitable for educational apps
VOICE = "ar-EG-SalmaNeural"

audio_dir = os.path.join("assets", "audio")
os.makedirs(audio_dir, exist_ok=True)

audios = {
    # Intro and lessons
    "welcome": "أَهْلًا وَسَهْلًا بِيكْ يَا بَطَلْ فِي تَطْبِيقِ السَّاعَةِ اللَّذِيذْ! هَنِتْعَلِّمْ سَوَا إِزَّايْ نِقْرَا السَّاعَةْ بِطَرِيقَةْ سَهْلَةْ وَبَسِيطَةْ. يَلَّا بِينَا نِبْدَأْ!",
    "intro": "السَّاعَةْ هِيَّ الْأَدَاةْ اللَّي بِنَعْرَفْ بِيهَا الْوَقْتْ عَلَشَانْ نُنَظِّمْ يُومْنَا وَنِعْمِلْ كُلِّ حَاجَاتْنَا فِي مِيعَادْهَا.",
    "why": "بِنِسْتَخْدِمْ السَّاعَةْ عَلَشَانْ نِعْرَفْ الْوَقْتْ وَنُنَظِّمْ يُومْنَا. فَهِيَّ بِتْسَاعِدْنَا نِعْرَفْ إِمْتَى نِصْحَى، وَنِرُوحْ الْمَدْرَسَةْ، وَنِذَاكِرْ، وَنِلْعَبْ، وَنِنَامْ. كَمَانْ بِتْخَلِّينَا نُوصَلْ مَوَاعِيدْنَا فِي الْوَقْتِ الْمُنَاسِبْ، وَبِتْعَلِّمْنَا النِّظَامْ وَالِالْتِزَامْ.",
    "hands_intro": "وِشِّ السَّاعَةْ هُوَ الْجُزْءِ الدَّائِرِي اللَّي بِنْشُوفْ عَلِيهِ الْأَرْقَامْ.",
    "numbers_intro": "الْأَرْقَامْ مِنْ وَاحِدْ لِاتْنَاشَرْ، وَبِتْسَاعِدْنَا نِقْرَا الْوَقْتْ.",
    "short_hand": "عَقْرَبِ السَّاعَاتْ بِيِكُونْ قُصَيَّرْ وَبِيِوَضَّحْ السَّاعَةْ كَامْ.",
    "long_hand": "عَقْرَبِ الدَّقَايِقْ بِيِكُونْ أَطْوَلْ وَبِيِوَضَّحْ الدَّقَايِقْ.",
    "second_hand": "عَقْرَبِ الثَّوَانِي بِيِكُونْ رُفَيَّعْ وَسَرِيعْ وَبِيِتْحَرَّكْ كُلِّ ثَانِيَةْ.",
    "half_intro": "لَمَّا عَقْرَبِ الدَّقَايِقْ يِكُونْ عَلَى الرَّقَمْ سِتَّةْ، يِبْقَى عَدَّى تَلَاتِينْ دِيقَةْ، وَنِقُولْ: وَنِصْ. الْقَاعِدَةِ الْبَسِيطَةْ: عَقْرَبِ الدَّقَايِقْ عَلَى سِتَّةْ يُسَاوِي وَنِصْ. وَعَقْرَبِ السَّاعَاتْ يِكُونْ بِينْ رَقَمِينْ، وَنِقْرَا الرَّقَمِ الْأَصْغَرْ.",
    "quarter_intro": "رُبْعِ السَّاعَةْ يَعْنِي خَمْسْتَاشَرْ دِيقَةْ. أَوَّلًا: وَالرُّبْعْ. لَمَّا عَقْرَبِ الدَّقَايِقْ يِكُونْ عَلَى الرَّقَمْ تَلَاتَةْ، نِقُولْ وَالرُّبْعْ. مَثَلًا: السَّاعَةْ وَاحْدَةْ وَالرُّبْعْ. ثَانِيًا: إِلَّا رُبْعْ. لَمَّا عَقْرَبِ الدَّقَايِقْ يِكُونْ عَلَى الرَّقَمْ تِسْعَةْ، نِقُولْ إِلَّا رُبْعْ. وَنِنْظُرْ لِلسَّاعَةِ الْقَادِمَةْ. مَثَلًا: لَمَّا عَقْرَبِ السَّاعَاتْ يِكُونْ بِينْ وَاحِدْ وَاتْنِينْ، وَعَقْرَبِ الدَّقَايِقْ عَلَى تِسْعَةْ، نِقُولْ السَّاعَةْ اِتْنِينْ إِلَّا رُبْعْ. الْقَاعِدَةِ الْبَسِيطَةْ: عَقْرَبِ الدَّقَايِقْ عَلَى تَلَاتَةْ يُسَاوِي وَالرُّبْعْ. عَقْرَبِ الدَّقَايِقْ عَلَى تِسْعَةْ يُسَاوِي إِلَّا رُبْعْ.",
    "third_intro": "تِلْتِ السَّاعَةْ يَعْنِي عِشْرِينْ دِيقَةْ. أَوَّلًا: وَالتِّلْتْ. لَمَّا عَقْرَبِ الدَّقَايِقْ يِكُونْ عَلَى الرَّقَمْ أَرْبَعَةْ، نِقُولْ وَالتِّلْتْ. مَثَلًا: السَّاعَةْ وَاحْدَةْ وَالتِّلْتْ. ثَانِيًا: إِلَّا تِلْتْ. لَمَّا عَقْرَبِ الدَّقَايِقْ يِكُونْ عَلَى الرَّقَمْ تَمَانْيَةْ، يِبْقَى بَاقِي عِشْرِينْ دِيقَةْ عَلَى السَّاعَةِ الْجِدِيدَةْ، وَنِقُولْ إِلَّا تِلْتْ. مَثَلًا: لَمَّا عَقْرَبِ السَّاعَاتْ يِكُونْ بِينْ وَاحِدْ وَاتْنِينْ، وَعَقْرَبِ الدَّقَايِقْ عَلَى تَمَانْيَةْ، نِقُولْ السَّاعَةْ اِتْنِينْ إِلَّا تِلْتْ. الْقَاعِدَةِ الْبَسِيطَةْ: عَقْرَبِ الدَّقَايِقْ عَلَى أَرْبَعَةْ يُسَاوِي وَالتِّلْتْ. عَقْرَبِ الدَّقَايِقْ عَلَى تَمَانْيَةْ يُسَاوِي إِلَّا تِلْتْ."
}

# Hours 1 to 12
hours_ar = {
    1: "وَاحْدَةْ",
    2: "اِتْنِينْ",
    3: "تَلَاتَةْ",
    4: "أَرْبَعَةْ",
    5: "خَمْسَةْ",
    6: "سِتَّةْ",
    7: "سَبْعَةْ",
    8: "تَمَانْيَةْ",
    9: "تِسْعَةْ",
    10: "عَشَرَةْ",
    11: "حِدَاشَرْ",
    12: "اِتْنَاشَرْ"
}

# Generate Hour clips
for h, name in hours_ar.items():
    audios[f"hour_{h}"] = f"السَّاعَةْ {name}"

# Generate Half-hour clips
for h, name in hours_ar.items():
    audios[f"half_{h}"] = f"السَّاعَةْ {name} وَنِصْ"

# Generate Quarter-hour clips (to cover playground selections)
for h, name in hours_ar.items():
    audios[f"q_past_{h}"] = f"السَّاعَةْ {name} وَرُبْعْ"
    audios[f"q_to_{h}"] = f"السَّاعَةْ {name} إِلَّا رُبْعْ"

# Generate Third-hour clips (to cover playground selections)
for h, name in hours_ar.items():
    audios[f"t_past_{h}"] = f"السَّاعَةْ {name} وَالتِّلْتْ"
    audios[f"t_to_{h}"] = f"السَّاعَةْ {name} إِلَّا تِلْتْ"



async def make_audio(name, text):
    output_path = os.path.join(audio_dir, f"{name}.mp3")
    print(f"Generating {name}.mp3...")
    communicate = edge_tts.Communicate(text, VOICE)
    await communicate.save(output_path)

async def main():
    tasks = []
    # Limit concurrency to not hit rate limits or overwhelm the socket
    semaphore = asyncio.Semaphore(5)
    
    async def sem_make_audio(name, text):
        async with semaphore:
            # Add retries in case of network instability
            for attempt in range(3):
                try:
                    await make_audio(name, text)
                    break
                except Exception as e:
                    print(f"Error generating {name} (attempt {attempt + 1}): {e}")
                    if attempt == 2:
                        raise e
                    await asyncio.sleep(1)

    for name, text in audios.items():
        tasks.append(sem_make_audio(name, text))
        
    await asyncio.gather(*tasks)
    print("All audio files generated successfully!")

if __name__ == "__main__":
    asyncio.run(main())
