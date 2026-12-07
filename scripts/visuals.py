"""Render precise, labeled diagrams and their animated GIFs using Pillow."""
from math import atan2, cos, pi, sin
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

DEST = Path("site/assets")
WIDTH, HEIGHT = 660, 266
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
BG = "#101722"
GRID = "#1b2635"
INK = "#c3cfe0"
MUTED = "#8393ab"
OUTLINE = "#405570"
AMBER = "#f4be69"
BLUE = "#80b9ff"
MINT = "#71d7c1"


def text(draw, pos, label, fill=INK, size=22, anchor="mm"):
    draw.text(pos, label, fill=fill, font=ImageFont.truetype(FONT, size), anchor=anchor)


def arrow(draw, start, end, fill=OUTLINE):
    x, y = end
    angle = atan2(y - start[1], x - start[0])
    draw.line([start, end], fill=fill, width=3)
    tip = [(x, y)]
    for delta in (-pi / 6, pi / 6):
        tip.append((x - 11 * cos(angle + delta), y - 11 * sin(angle + delta)))
    draw.polygon(tip, fill=fill)


def box(draw, rect, label, accent=OUTLINE, active=False, size=21):
    left, top, right, bottom = rect
    draw.rounded_rectangle(rect, radius=8, fill="#223049" if active else "#151f2d", outline=accent, width=2)
    text(draw, ((left + right) // 2, (top + bottom) // 2), label, accent if active else INK, size)


def array(draw, step):
    for i, val in enumerate([12, 24, 36, 48]):
        x = 111 + i * 115
        active = step == i
        color = BLUE if active else OUTLINE
        box(draw, (x, 99, x + 90, 157), str(val), color, active, 26)
        text(draw, (x + 45, 75), f"[{i}]", BLUE if active else MUTED, 19)
        text(draw, (x + 45, 183), f"0x{0x1000 + i * 4:X}", BLUE if active else MUTED, 17)
        if active:
            arrow(draw, (x + 45, 47), (x + 45, 59), BLUE)
    text(draw, (330, 230), "ILLUSTRATED WITH 4-BYTE INTEGERS", MUTED, 16)


def memory(draw, step):
    text(draw, (145, 52), "FUNCTION SCOPE", BLUE, 19)
    text(draw, (501, 52), "DYNAMIC STORAGE", MINT, 19)
    active_owner = step < 3
    active_data = 0 < step < 3
    box(draw, (49, 107, 241, 167), "owner" if active_owner else "owner destroyed", BLUE if active_owner else OUTLINE, active_owner, 17)
    box(draw, (419, 107, 583, 167), "int(42)" if active_data else ("released" if step == 3 else "unallocated"), MINT if active_data else OUTLINE, active_data, 19)
    if active_data:
        arrow(draw, (250, 137), (407, 137), MINT)
        text(draw, (330, 111), "owns", MINT, 17)
    text(draw, (330, 224), ["ENTER SCOPE", "ALLOCATE", "READ THROUGH OWNER", "LEAVE SCOPE"][step], MUTED, 17)


def vector(draw, step):
    text(draw, (70, 73), "OLD", MUTED, 18)
    text(draw, (70, 182), "NEW", MINT, 18)
    for row, y in enumerate((47, 156)):
        for i, value in enumerate(("12", "24", "36", "48")):
            if row == 0 and i == 3:
                continue
            visible = (row == 0 and step < 3) or (row == 1 and step >= 2 and (i < 3 or step == 3))
            accent = (BLUE if row == 0 else MINT) if visible else OUTLINE
            x = 121 + i * 123
            box(draw, (x, y, x + 100, y + 52), value if visible else "—", accent, visible)
            if row == 0 and step == 2:
                arrow(draw, (x + 50, 109), (x + 50, 145), MINT)
    text(draw, (330, 235), ["CAPACITY FULL", "RESERVE NEW STORAGE", "TRANSFER ELEMENTS", "INSERT & RELEASE OLD STORAGE"][step], MUTED, 16)


def threads(draw, step):
    for row, label in enumerate(("CALLER", "WORKER")):
        y = 94 + row * 92
        text(draw, (23, y), label, MUTED, 17, "lm")
        arrow(draw, (127, y), (632, y))
    steps = [(144, 94, "start"), (251, 186, "work"), (370, 186, "finish"), (491, 94, "join")]
    arrow(draw, (206, 123), (246, 161), BLUE)
    arrow(draw, (454, 159), (486, 124), MINT)
    for i, (x, y, label) in enumerate(steps):
        accent = MINT if i == 3 else BLUE
        box(draw, (x, y - 23, x + 99, y + 23), label, accent if i == step else OUTLINE, i == step, 19)
    text(draw, (330, 236), "TIME FLOWS LEFT TO RIGHT", MUTED, 16)


def mutex(draw, step):
    text(draw, (168, 54), "THREAD A", BLUE, 20)
    text(draw, (503, 54), "THREAD B", MINT, 20)
    owner = "A" if step < 2 else "B"
    box(draw, (63, 91, 269, 143), "owns lock" if owner == "A" else "finished", BLUE if owner == "A" else OUTLINE, owner == "A")
    box(draw, (396, 91, 602, 143), "owns lock" if owner == "B" else "waiting", MINT if owner == "B" else OUTLINE, owner == "B")
    box(draw, (223, 187, 437, 238), "counter = " + str([0, 1, 1, 2][step]), AMBER, True)
    start = (180, 149) if owner == "A" else (486, 149)
    arrow(draw, start, (278 if owner == "A" else 382, 181), BLUE if owner == "A" else MINT)


for name, render in {"array": array, "memory": memory, "vector": vector, "threads": threads, "mutex": mutex}.items():
    frames = []
    for index in range(4):
        image = Image.new("RGB", (WIDTH, HEIGHT), BG)
        draw = ImageDraw.Draw(image)
        for y in range(8, HEIGHT, 16):
            for x in range(8, WIDTH, 16):
                draw.point((x, y), fill=GRID)
        render(draw, index)
        frames.append(image)
        image.save(DEST / f"{name}-{index}.webp", lossless=True)
    frames[0].save(DEST / f"{name}.gif", save_all=True, append_images=frames[1:],
                   duration=[900, 900, 900, 1300], loop=0, optimize=True)
