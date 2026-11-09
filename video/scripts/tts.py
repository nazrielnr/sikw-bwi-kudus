# edge-tts + timestamp per kata. Pakai: tts.py <voice> <rate> <pitch> <text> <out.mp3> <out.words.json>
import asyncio, json, sys
import edge_tts

async def main(voice, rate, pitch, text, out, words_out):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(out, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"w": ch["text"], "s": round(s, 3), "e": round(s + ch["duration"] / 1e7, 3)})
    json.dump(words, open(words_out, "w"), ensure_ascii=False)

asyncio.run(main(*sys.argv[1:7]))
