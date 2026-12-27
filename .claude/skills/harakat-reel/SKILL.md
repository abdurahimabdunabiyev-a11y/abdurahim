---
name: harakat-reel
description: Make a vertical 9:16 collage reel whose strength is movement, entirely in code - one continuous camera path, letters that shoot up behind the hero, a pencil drawing that tears open into colour, a dive into an eye or a screen, swinging, dropping and flipping objects, a travelling magnifier - and measure the motion so the result is never a slideshow. Use when the user asks for a harakat reel, "jonli video", "zerikarli bo'lmasin", a motion collage, camera movement, or wants a still-looking video brought to life.
---

# Harakat reel

A picture is easy to copy. Movement is what makes it live. This skill moves three things at once: the camera, the pieces, and the change from scene to scene.
Answer in the user's language (Uzbek if they write Uzbek). Most users are not programmers: short steps, no jargon.

## What you need
Python 3.10+ and: `pip install pillow numpy opencv-python imageio-ffmpeg` (ffmpeg comes with the last one).

## Steps
1. **Ask:** the topic, whether they have a voice recording, and optionally a video whose movement they like. Take only the movement from it, never its pictures, words or characters.
2. **Script:** offer 3 openings. 4-6 short sentences. The user picks.
3. **Shot list:** one row per scene: word it starts on, hero, camera move, how it enters. Show it before making art.
4. **Art.** The user makes these in any image generator:
   - The hero, whole, on flat magenta: `One [character], waist up, facing the camera, on a perfectly flat pure magenta #FF00FF background, nothing cut off except the bottom edge, no text, no white outline, no shadow. Richly detailed collage style.`
   - One sheet of objects: `Sprite sheet of 6 separate objects on a perfectly flat pure magenta #FF00FF background, wide empty gaps, nothing touching, nothing cut off, no text, no white outline, no shadows. Same style and light as the hero. Objects: 1) ... 6) ...`
   Use the same hero picture for the close-up and the wide shot. Two different poses make a zoom jump.
5. **Cut:** `python scripts/cut.py hero.png sheet1.png` writes `assets/*.png` and `pieces.jpg`. Look at it for the names.
6. **Write `reel.json`** next to `assets` (format below).
7. **Stills:** `python scripts/reel.py reel.json --stills 0.5 1.5 3 4.5`, open `stills.jpg`, fix cut-off pieces, overlaps and covered faces.
8. **Render:** `python scripts/reel.py reel.json` writes `reel.mp4`.
9. **Measure:** `python scripts/motion.py reel.mp4`, or `python scripts/motion.py reference.mp4 reel.mp4` to compare. Fix every second marked `still` unless the calm is on purpose. Then use the checklist.

## reel.json
```json
{
  "duration": 8,
  "voice": "voice.mp3",
  "music": "music.mp3",
  "scenes": [
    {"start": 0, "sky": ["#12306b", "#c98d3f"],
     "camera": [[0, 0, -260, 2.3, 0], [1.2, 0, 0, 1.0, 0], [2.4, 0, -160, 1.5, -1.5]],
     "titles": [{"word": "Qarang", "y": 520, "color": "#ffd23f", "at": 0.1}],
     "items": [{"img": "a0", "x": 540, "y": 1250, "h": 1500, "z": 0, "move": "still"}]},
    {"start": 2.4, "sky": ["#efe9da", "#efe9da"], "look": "sketch", "enter": "cut",
     "lens": [[0.3, 200, 900, 10], [0.8, 400, 950, 190], [2.0, 700, 950, 190]],
     "items": [{"img": "a0", "x": 540, "y": 1250, "h": 1500, "z": 0, "move": "still"}]},
    {"start": 4.6, "sky": ["#12306b", "#c98d3f"], "enter": "tear",
     "items": [{"img": "b0", "x": 540, "y": 900, "h": 800, "z": 0, "move": "swing"},
               {"img": "b1", "x": 260, "y": 1560, "h": 330, "z": -220, "move": "drop", "at": 0.5}]},
    {"start": 6.4, "sky": ["#efe9da", "#d9c79c"], "enter": "dive", "into": [540, 860],
     "items": [{"img": "b2", "x": 540, "y": 1000, "h": 900, "z": 0, "move": "flip", "turn": 0.4}]}
  ],
  "captions": [["izohga yozing", 6.6, 7.8]]
}
```
- Canvas 1080x1920. `x`, `y` = centre of a piece, `h` = height in pixels. `z`: 0 hero, 300-900 farther, -200 to -350 close to the lens.
- `camera` keys: `[seconds from scene start, x, y, zoom, roll]`. The path runs through the keys without stopping at them. To hold, repeat a key.
- `move`: `rise`, `drop`, `swing` (`arm` = rope length), `flip` (`turn` = when), `pop`, `sway`, `bob`, `fly` (to `to_x`), `spin`, `still`. `at` = seconds from scene start when the piece enters.
- `path` replaces `move` with an own route: `[[seconds, x, y, h, turn], ...]`.
- `titles`: big words behind the hero. `y`, `color`, `at`, `until` (letters fly out), `size`. The hero's head should cover a little of the word but leave it readable.
- `look: "sketch"` turns the scene into a pencil drawing. Use a pale sky. `lens` = a glass that shows colour: `[seconds, x, y, radius]`.
- `enter`: `jump` (down), `whip` (sideways), `tear` (the old scene rips open, best after a sketch), `dive` (into the point `into` of the old scene: an eye, a screen, a window), `cut`.
- `captions`: small words under the hero. `texture` and `flare` also exist: `dots`, `news`, `canvas`, `lines`, `scan`, `paper`; `{"x", "y", "power"}`.
- `voice` and `music` are optional. Only music the user has the right to use.

## Rules of movement
1. **The camera never dies.** Plan it as one path for the whole video: out, in, sideways, in. Do not write "more movement"; write where it goes and when.
2. **Open close, then pull back.** Start on the face or the detail, reveal the whole in about a second.
3. **Every piece has an entrance, a pause and an exit.** A piece that only sits there is a photo.
4. **Each scene turns into the next one.** The drawing tears into colour, the eye becomes a screen. Use 2-3 kinds of transition, not all of them.
5. **Fast, then calm.** A fast move takes 0.3-0.6 seconds and settles softly. Then let the viewer read.
6. **Depth.** Background, hero, word and one near piece move at different speeds.
7. **Movement follows the voice.** Scenes and big words start on the spoken word. Take the times from the recording, never guess.
8. **No random wobble.** If a move has no reason (reveal, follow, connect), remove it.

## When the user says "it's not alive"
Ask for the second, measure with `motion.py`, look at that second, and change that camera key or that piece. Do not remake the whole video.

## Checklist before showing the video
- Does the first half second already move?
- Does the measurement show no unplanned still seconds?
- Is any face or hand cut off or covered by a word?
- Does each scene start on its word?
- Are the top 200 and bottom 300 pixels free of important things?
