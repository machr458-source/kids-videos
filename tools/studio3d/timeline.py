# per-frame animation states for the 3D renderer, from the same analysis as render.py
import sys, json, math, numpy as np
import os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import render
spec = json.load(open(sys.argv[1])); t0, t1 = float(sys.argv[2]), float(sys.argv[3])
v = render.Video(spec); out = []
SHOTS_CLOSE = [dict(dist=9.0, camY=3.2, lookY=2.2, sway=0.10), dict(dist=6.2, camY=3.4, lookY=2.9, orbit=0.35, sway=0.06),
         dict(dist=7.5, camY=2.8, lookY=2.6, orbit=-0.3, sway=0.08)]
SHOTS_FULL = [dict(dist=10.5, camY=2.6, lookY=2.05, sway=0.12), dict(dist=9.5, camY=3.4, lookY=2.0, orbit=0.25, sway=0.05),
              dict(dist=10.0, camY=2.2, lookY=2.1, orbit=-0.25, sway=0.06)]
shots = SHOTS_FULL if spec.get("full_body", True) else SHOTS_CLOSE
if spec.get("shots") == "calm": shots = [dict(dist=10.5, camY=2.6, lookY=2.05, sway=0.05), dict(dist=9.0, camY=2.9, lookY=2.2, sway=0.04)]
for i in range(int((t1 - t0) * 30)):
    t = t0 + i / 30; sc = v.scene(t)
    pose = dict(v.pose(t))
    act = sc.get("act"); ph = (t * 2.0) % 1.0
    if act == "dance":
        bph, _ = v.beat_phase(t); bi = int(np.searchsorted(v.beats, t)); sd = 1 if bi % 2 else -1
        pose["hop"] = 0.32 * math.sin(bph * math.pi) ** 2; pose["squash"] = 0.07 * max(0, math.cos(bph * 2 * math.pi)) ** 3
        pose["sway"] = 0.22 * sd * math.sin(bph * math.pi); pose["wing"] = 0.35 + 0.55 * max(0, math.cos(bph * 2 * math.pi))
        pose["stepL"] = 0.25 * max(0, sd * math.sin(bph * math.pi)); pose["stepR"] = 0.25 * max(0, -sd * math.sin(bph * math.pi)); pose["nod"] = 0.4 * math.sin(bph * math.pi) ** 2
    if act in ("shake", "stomp", "clap", "jumpb", "spin"):
        bph, _ = v.beat_phase(t); bi = int(np.searchsorted(v.beats, t)); sd = 1 if bi % 2 else -1
        up = math.sin(bph * math.pi) ** 2; hit = max(0, math.cos(bph * 2 * math.pi)) ** 3
        for k in ("hop", "squash", "stepL", "stepR", "sway", "tilt"): pose[k] = 0
        if act == "shake":
            pose["wing"] = 0.25 + 0.7 * abs(math.sin(bph * 2 * math.pi)); pose["sway"] = 0.12 * math.sin(bph * 4 * math.pi); pose["hop"] = 0.08 * up; pose["tilt"] = 0.25 * sd * up
        elif act == "stomp":
            pose["stepL" if sd > 0 else "stepR"] = 0.5 * up; pose["sway"] = -0.12 * sd * up; pose["squash"] = 0.09 * hit; pose["wing"] = 0.3 + 0.25 * up
        elif act == "clap":
            pose["wing"] = 1.35 * up; pose["clap"] = (1 - up) ** 2; pose["nod"] = 0.5 * hit; pose["hop"] = 0.05 * up
        elif act == "jumpb":
            pose["hop"] = 0.75 * up; pose["squash"] = 0.12 * hit; pose["wing"] = 0.2 + 0.8 * up; pose["stepL"] = pose["stepR"] = 0.12 * up
        elif act == "spin":
            per = (v.beats[min(bi, len(v.beats) - 1)] - v.beats[max(bi - 1, 0)]) or 0.52
            pose["turn"] = 2 * math.pi * ((t - sc["start"]) / (per * 4) % 1.0); pose["hop"] = 0.12 * up; pose["wing"] = 0.6
    if act == "sleep": pose["blink"] = max(pose.get("blink", 0), 0.88); pose["hop"] = 0; pose["nod"] = 0.25 * math.sin(t * 0.9); pose["squash"] = 0; pose["stepL"] = pose["stepR"] = 0; pose["sway"] = 0.05 * math.sin(t * 0.8)
    if act == "calm": pose["hop"] = pose.get("hop", 0) * 0.15; pose["nod"] = pose.get("nod", 0) * 0.4; pose["squash"] = 0; pose["stepL"] = pose["stepR"] = 0; pose["sway"] = 0.06 * math.sin(t * 1.2)
    elif act == "jump": pose["hop"] = max(pose.get("hop", 0), 0.55 * math.sin(ph * math.pi) ** 2); pose["squash"] = 0.08 * max(0, math.cos(ph * 2 * math.pi)) ** 3
    elif act == "fly": pose["wing"] = 0.5 + 0.5 * math.sin(t * 14); pose["hop"] = 0.25 + 0.1 * math.sin(t * 3)
    elif act == "swim": pose["sway"] = 0.25 * math.sin(t * 3); pose["wing"] = 0.4 + 0.3 * math.sin(t * 6); pose["tilt"] = 0.15 * math.sin(t * 3)
    elif act == "walk": pose["stepL"] = 0.3 * max(0, math.sin(t * 2 * math.pi)); pose["stepR"] = 0.3 * max(0, -math.sin(t * 2 * math.pi)); pose["sway"] = 0.18 * math.sin(t * 2 * math.pi)
    prev = v.spec["scenes"][max(0, v.spec["scenes"].index(sc) - 1)] if sc in v.spec["scenes"] else {}
    for w in sc.get("wear", []): pose[w] = 1.0 if w in prev.get("wear", []) and prev is not sc else render.pop((t - sc["start"] - sc.get("wear_at", 0.3)) / 0.6)
    shot = shots[int(t // 8) % len(shots)]
    L = next((l for l in v.lines if l["start"] - 0.35 <= t < l.get("hold", l["end"])), None)
    kara = dict(text=L["text"], words=L["words"]) if L else None
    word = None
    if sc.get("word"): word = dict(text=sc["word"], pop=render.pop((t - sc["start"] - 0.2) / 0.5))
    if L and L["text"].replace(" ", "").startswith("B,I,N,G,O") :          # spell the name letter by letter as it is sung
        ws = [w for w in L["words"][:5]]; k = sum(1 for w in ws if t >= w)
        word = dict(text="-".join("BINGO"[:k]), pop=render.pop((t - ws[k - 1]) / 0.35 + 0.35)) if k else None
    bg = sc.get("bg", "meadow"); prop = dict(name=sc["prop3d"], n=sc.get("n"), color=sc.get("color"), pop=render.pop((t - sc["start"] - 0.1) / 0.6) if prev.get("prop3d") != sc.get("prop3d") or prev is sc else 1.0, age=t - sc["start"]) if sc.get("prop3d") else None
    out.append(dict(t=t, pose=pose, shot=shot, scene=("bath" if bg == "bathroom" else bg) + "|" + (sc.get("season") or v.spec.get("season") or "summer"), kara=kara, word=word, fx=(sc.get("fx") or [None])[0], prop=prop))
json.dump(out, open(sys.argv[4], "w"))
print(len(out), "frames")
