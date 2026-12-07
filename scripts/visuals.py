"""Export the featured GIFs and card previews from the running lesson player."""
import argparse
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / "site" / "assets"
# name, lesson route (including concept when needed), preview frame (zero-based)
FEATURED = [
    ("array", "arrays", 2),
    ("memory", "memory-layout/2", 1),
    ("threads", "threads", 3),
    ("vector", "sequences", 1),
    ("mutex", "data-races/2", 1),
]


def capture(locator):
    return Image.open(BytesIO(locator.screenshot())).convert("RGB")


def export(page, base, name, route, preview_frame):
    page.goto(f"{base.rstrip('/')}/#/cpp/lesson/{route}")
    player = page.locator("#walkthrough")
    frames = player.locator("[data-frame]")
    frames.first.wait_for()
    if page.locator(".core-select:visible").count():
        page.locator(".core-select").select_option("2")
    scene = player.locator(".walk-body")
    images, durations = [], []
    # Lock the export's height to the tallest caption, to keep all frames aligned.
    heights = []
    for button in frames.all():
        button.click()
        heights.append(scene.bounding_box()["height"])
    scene.evaluate("(node, h) => node.style.minHeight = Math.ceil(h) + 'px'", max(heights))
    for i, button in enumerate(frames.all()):
        button.click()
        for delay in (180, 220, 250):
            page.wait_for_timeout(delay)
            images.append(capture(scene))
            durations.append(delay)
        page.wait_for_timeout(900)
        images.append(capture(scene))
        words = len(player.locator(".step-detail").inner_text().split())
        durations.append(max(2300, words * 235))
        if i == preview_frame:
            preview = capture(player.locator(".walk-canvas"))
            preview.save(ASSETS / f"{name}-preview.webp", lossless=True)
    images[0].save(ASSETS / f"{name}.gif", save_all=True, append_images=images[1:],
                   duration=durations, loop=0, optimize=True, disposal=1)
    print(f"Exported {name}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://localhost:8000")
    parser.add_argument("--chrome", help="Optional path to a local Chromium executable")
    parser.add_argument("--only", choices=[entry[0] for entry in FEATURED], help="Regenerate one animation")
    args = parser.parse_args()
    with sync_playwright() as automation:
        browser = automation.chromium.launch(executable_path=args.chrome)
        page = browser.new_page(viewport={"width": 1310, "height": 880}, device_scale_factor=1)
        for entry in FEATURED:
            if args.only is None or args.only == entry[0]:
                export(page, args.base, *entry)
        browser.close()
