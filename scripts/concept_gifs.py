"""Render the authored SVG frames in a Pages build as downloadable animated GIFs."""
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
from os import cpu_count
from pathlib import Path
import xml.etree.ElementTree as ET

import cairosvg
from PIL import Image

SVG = "{http://www.w3.org/2000/svg}"
ET.register_namespace("", SVG[1:-1])


def export(path):
    root = ET.parse(path).getroot()
    for style in root.findall(f"{SVG}style"):
        root.remove(style)
    frames = root.findall(f"{SVG}g")
    if len(frames) < 2:
        raise ValueError(f"Missing animation frames in {path}")
    images = []
    for current in frames:
        # Rasterize just the current frame; photo-based films have many intermediate positions.
        for frame in list(root.findall(f"{SVG}g")):
            root.remove(frame)
        current.set("opacity", "1")
        root.append(current)
        png = cairosvg.svg2png(bytestring=ET.tostring(root), output_width=660)
        with Image.open(BytesIO(png)) as image:
            background = Image.new("RGB", image.size, "#101c2b")
            rgba = image.convert("RGBA")
            background.paste(rgba, mask=rgba.getchannel("A"))
            images.append(background)
    images[0].save(path.with_suffix(".gif"), save_all=True, append_images=images[1:],
                   duration=[int(frame.get("data-duration", "3000")) for frame in frames], loop=0, optimize=True)


if __name__ == "__main__":
    for directory in ("diagrams", "films"):
        sources = sorted(p for p in (Path("dist") / directory).glob("*.svg") if not p.stem.endswith("-mobile"))
        if not sources:
            raise SystemExit("Build the site before exporting " + directory)
        with ProcessPoolExecutor(max_workers=min(4, cpu_count() or 1)) as pool:
            list(pool.map(export, sources))
        print(f"Exported {len(sources)} animated GIFs in {directory}.", flush=True)
