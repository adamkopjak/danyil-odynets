"""Works out how air flows around Danyil in the opening photo, for the lines behind him.

Run this after replacing src/photos/danyil-medal.webp (a cut-out with a transparent background):

    pip install numpy scipy pillow
    python3 tools/airflow.py > src/air/silhouette.js
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, binary_erosion, binary_fill_holes, distance_transform_edt, gaussian_filter

PHOTO = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "src/photos/danyil-medal.webp"
END, ROUND = 0.835, 0.2  # the page fades him out here, so his figure ends there with a round lower edge
SIZE, PAD, SPOTS = 480, 60, 44

# his outline, without the small gaps between arms and body
alpha = Image.open(PHOTO).convert("RGBA").split()[3]
alpha = alpha.resize((round(SIZE * alpha.width / alpha.height), SIZE), Image.LANCZOS)
body = np.pad(np.asarray(alpha, float) / 255, PAD)
body = binary_fill_holes(binary_closing(gaussian_filter(body, 3) > 0.38, iterations=18))
middle = body.shape[1] / 2
y, x = np.mgrid[0 : body.shape[0], 0 : body.shape[1]]
x, y = (x - middle) / SIZE, (y - PAD) / SIZE
low = np.clip((y - (END - ROUND)) / ROUND, 0, 1)
body &= np.abs(x - 0.005) < np.where(low > 0, 0.19 * np.sqrt(np.clip(1 - low**2.2, 0, 1)), 9)
body = gaussian_filter(body.astype(float), 5) > 0.5

# spread small vortices evenly just inside the outline
edge = np.argwhere(body & ~binary_erosion(body))[:, ::-1]
depth = distance_transform_edt(body)
inside = np.argwhere((depth > 14) & (depth < 17))[:, ::-1]
edge, inside = ((p - [middle, PAD]) / SIZE for p in (edge, inside))
spots, far = [inside[0]], np.full(len(inside), 9.0)
for _ in range(SPOTS - 1):
    far = np.minimum(far, ((inside - spots[-1]) ** 2).sum(1))
    spots.append(inside[far.argmax()])
spots = np.array(spots)

# choose their strengths so that his outline becomes a streamline and nothing circulates around him
pull = 0.5 * np.log(((edge[:, None] - spots[None]) ** 2).sum(2) + 1e-9)
rows = np.vstack([
    np.hstack([pull, -np.ones((len(edge), 1))]),
    np.hstack([np.full(SPOTS, 300.0), [0]]),
    np.hstack([np.eye(SPOTS) * 0.02, np.zeros((SPOTS, 1))]),
])
answer = np.linalg.lstsq(rows, np.concatenate([-edge[:, 1], np.zeros(SPOTS + 1)]), rcond=None)[0]
error = np.abs(np.hstack([pull, -np.ones((len(edge), 1))]) @ answer + edge[:, 1]).max()
print(f"largest error {error:.1%} of his height", file=sys.stderr)

columns = np.arange(-0.225, 0.2251, 0.0125)
top, bottom = [], []
for c in columns:
    i = round(c * SIZE + middle)
    hit = np.flatnonzero(body[:, i]) if 0 <= i < body.shape[1] else []
    top.append("null" if len(hit) == 0 else f"{(hit[0] - PAD) / SIZE:.4g}")
    bottom.append("null" if len(hit) == 0 else f"{(hit[-1] - PAD) / SIZE:.4g}")
points = [f"[{a:.4f}, {b:.4f}, {k:.5f}]" for (a, b), k in zip(spots, answer)]

print(f"""// The airflow around Danyil in the opening photo. Made by tools/airflow.py from photos/danyil-medal.webp, do not edit by hand.
// {SPOTS} small vortices inside his outline ([x, y, strength]) reproduce it at any size.
// Units: 1 is the height of the photo. x starts at its middle, y at its top.
export const LEVEL = {answer[-1]:.5f}
export const VORTICES = [""")
for i in range(0, SPOTS, 4):
    print("  " + ", ".join(points[i : i + 4]) + ",")
print(f"""]
// His outline, column by column: first and last height at each x
export const COLUMNS = {{ from: {columns[0]:g}, step: {columns[1] - columns[0]:g} }}
export const TOP = [{", ".join(top)}]
export const BOTTOM = [{", ".join(bottom)}]""")
