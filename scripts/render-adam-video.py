"""Render public/media/adam-banana.mp4: Adam and gradient descent on Rosenbrock's curved valley.

A sample of an animation made outside the site and embedded with `::: video`. Any tool that writes
an .mp4 works the same way (Manim, After Effects, Keynote, a screen recording).

Needs: python3 with numpy and matplotlib, and ffmpeg.   Run:  python3 scripts/render-adam-video.py
The formulas are the same as src/lib/optim.js.
"""
import os, subprocess, tempfile
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "media")
STEPS, SECONDS, FPS, HOLD = 800, 8, 30, 1.5
START = (-1.2, 1.0)            # the classic starting point for this function
ADAM_LR, B1, B2, EPS = 0.1, 0.9, 0.999, 1e-8
GD_LR = 0.002                  # at 0.003 gradient descent no longer settles here

f = lambda x, y: (1 - x) ** 2 + 100 * (y - x * x) ** 2
grad = lambda x, y: np.array([-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)])

def run_gd():
    p = np.array(START); path = [p]
    for _ in range(STEPS):
        p = p - GD_LR * grad(*p); path.append(p)
    return np.array(path)

def run_adam():
    p = np.array(START); m = np.zeros(2); v = np.zeros(2); path = [p]
    for t in range(1, STEPS + 1):
        g = grad(*p)
        m = B1 * m + (1 - B1) * g
        v = B2 * v + (1 - B2) * g * g
        mh, vh = m / (1 - B1 ** t), v / (1 - B2 ** t)
        p = p - ADAM_LR * mh / (np.sqrt(vh) + EPS); path.append(p)
    return np.array(path)

def arrived(path):
    hit = [i for i, p in enumerate(path) if f(*p) < 1e-3]
    return hit[0] if hit else None

gd, ad = run_gd(), run_adam()
print("gradient descent: arrived", arrived(gd), "final loss", f(*gd[-1]))
print("adam:             arrived", arrived(ad), "final loss", f(*ad[-1]))

ACCENT, GREY, INK, MUTED, LINE = "#4a66ad", "#8a8a8a", "#0a0a0a", "#737373", "#d6d6d6"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 13})
fig = plt.figure(figsize=(7.2, 6.0), dpi=100)
ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(-1.5, 1.5); ax.set_ylim(-0.5, 2.0); ax.axis("off")
X, Y = np.meshgrid(np.linspace(-1.5, 1.5, 400), np.linspace(-0.5, 2.0, 400))
ax.contour(X, Y, f(X, Y), levels=np.geomspace(0.05, 600, 12), colors=LINE, linewidths=1)
ax.plot([1], [1], "o", ms=10, mfc="white", mec=INK, mew=2, zorder=5)
ax.plot([START[0]], [START[1]], "o", ms=10, mfc="none", mec=INK, mew=2, zorder=5)
(al,) = ax.plot([], [], color=ACCENT, lw=3.2, zorder=3); (ah,) = ax.plot([], [], "o", color=ACCENT, ms=12, mec="white", mew=2, zorder=7)
(gl,) = ax.plot([], [], color=GREY, lw=1.6, zorder=4); (gh,) = ax.plot([], [], "o", color=GREY, ms=11, mec="white", mew=2, zorder=6)
step = ax.text(0.04, 0.95, "", transform=ax.transAxes, color=INK, family="DejaVu Sans Mono", fontsize=20, va="top")
ax.text(0.04, 0.87, f"Adam  α {ADAM_LR}", transform=ax.transAxes, color=ACCENT, fontsize=18, va="top", weight="bold")
ax.text(0.04, 0.80, f"Gradient descent  η {GD_LR}", transform=ax.transAxes, color=GREY, fontsize=18, va="top", weight="bold")
ax.text(0.96, 0.04, "Rosenbrock function · minimum at (1, 1)", transform=ax.transAxes, color=MUTED, fontsize=15, ha="right")

with tempfile.TemporaryDirectory() as tmp:
    n = SECONDS * FPS
    frames = [round(i / (n - 1) * STEPS) for i in range(n)] + [STEPS] * int(HOLD * FPS)
    for i, s in enumerate(frames):
        gl.set_data(gd[: s + 1, 0], gd[: s + 1, 1]); gh.set_data([gd[s, 0]], [gd[s, 1]])
        al.set_data(ad[: s + 1, 0], ad[: s + 1, 1]); ah.set_data([ad[s, 0]], [ad[s, 1]])
        step.set_text(f"step {s:>3}")
        fig.savefig(os.path.join(tmp, f"f{i:04d}.png"), facecolor="white")
    fig.savefig(os.path.join(OUT, "adam-banana.jpg"), facecolor="white", pil_kwargs={"quality": 82})
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(tmp, "f%04d.png"),
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "slow", "-movflags", "+faststart",
                    os.path.join(OUT, "adam-banana.mp4")], check=True)
print("wrote public/media/adam-banana.mp4 and adam-banana.jpg")
