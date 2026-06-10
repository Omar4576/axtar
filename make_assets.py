from PIL import Image, ImageDraw, ImageFilter
import math
import random


ASSET_DIR = "assets"
random.seed(128)


def lerp(a, b, t):
    return int(a + (b - a) * t)


def gradient(size, stops):
    width, height = size
    img = Image.new("RGB", size)
    px = img.load()
    for y in range(height):
        t = y / max(height - 1, 1)
        left = stops[0]
        right = stops[-1]
        for i in range(len(stops) - 1):
            a_t, a_c = stops[i]
            b_t, b_c = stops[i + 1]
            if a_t <= t <= b_t:
                local = (t - a_t) / max(b_t - a_t, 0.001)
                left = (0, a_c)
                right = (1, b_c)
                c = tuple(lerp(a_c[k], b_c[k], local) for k in range(3))
                break
        else:
            c = left[1] if t < stops[0][0] else right[1]
        for x in range(width):
            px[x, y] = c
    return img


def add_noise(img, amount=18):
    width, height = img.size
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    opx = overlay.load()
    for y in range(height):
        for x in range(width):
            n = random.randint(-amount, amount)
            if n >= 0:
                opx[x, y] = (255, 255, 255, min(14, n))
            else:
                opx[x, y] = (0, 0, 0, min(14, -n))
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def draw_flame_towers(draw, x, y, scale, color, edge):
    towers = [
        [(x, y + 310 * scale), (x + 64 * scale, y + 70 * scale), (x + 112 * scale, y + 310 * scale)],
        [(x + 92 * scale, y + 330 * scale), (x + 168 * scale, y), (x + 226 * scale, y + 330 * scale)],
        [(x + 204 * scale, y + 316 * scale), (x + 280 * scale, y + 88 * scale), (x + 330 * scale, y + 316 * scale)],
    ]
    for pts in towers:
        draw.polygon(pts, fill=color)
        draw.line(pts + [pts[0]], fill=edge, width=max(2, int(3 * scale)))
        for i in range(5):
            yy = pts[1][1] + (i + 1) * 38 * scale
            draw.line((pts[0][0] + 14 * scale, yy, pts[2][0] - 10 * scale, yy + 16 * scale), fill=edge, width=1)


def draw_maiden_tower(draw, x, y, scale, color, edge):
    draw.rounded_rectangle((x, y, x + 86 * scale, y + 260 * scale), radius=int(16 * scale), fill=color)
    draw.rectangle((x + 16 * scale, y - 22 * scale, x + 70 * scale, y + 12 * scale), fill=color)
    draw.line((x, y + 48 * scale, x + 86 * scale, y + 32 * scale), fill=edge, width=max(2, int(3 * scale)))
    for i in range(5):
        draw.rectangle(
            (x + 22 * scale, y + (68 + i * 32) * scale, x + 36 * scale, y + (84 + i * 32) * scale),
            fill=edge,
        )


def save_hero():
    width, height = 2400, 980
    img = gradient(
        (width, height),
        [
            (0.00, (8, 12, 28)),
            (0.42, (11, 28, 39)),
            (0.72, (11, 47, 45)),
            (1.00, (4, 12, 17)),
        ],
    )
    img = add_noise(img, 12)
    draw = ImageDraw.Draw(img, "RGBA")

    # Slanted sky traces instead of soft blobs: sharp, fast, and a little impossible.
    for i in range(42):
        x = random.randint(-120, width + 120)
        y = random.randint(30, 520)
        length = random.randint(90, 260)
        color = random.choice([(51, 214, 205, 78), (255, 68, 93, 62), (87, 210, 127, 62), (244, 205, 92, 54)])
        draw.line((x, y, x + length, y - length * 0.22), fill=color, width=random.randint(1, 3))

    # Carpet-inspired angular constellations.
    for x in range(90, width, 190):
        base_y = 150 + int(38 * math.sin(x / 170))
        points = [(x, base_y), (x + 34, base_y + 46), (x + 86, base_y + 38), (x + 116, base_y - 18)]
        draw.line(points, fill=(247, 247, 229, 34), width=2)
        for px, py in points:
            draw.rectangle((px - 2, py - 2, px + 2, py + 2), fill=(247, 247, 229, 90))

    # Caspian horizon and kinetic grid.
    horizon = 650
    draw.rectangle((0, horizon, width, height), fill=(6, 22, 27, 198))
    for i in range(22):
        yy = horizon + i * 17
        alpha = max(12, 92 - i * 3)
        draw.line((0, yy, width, yy + int(20 * math.sin(i))), fill=(51, 214, 205, alpha), width=1)
    for x in range(-300, width + 360, 130):
        draw.line((x, height, width / 2 + (x - width / 2) * 0.18, horizon), fill=(255, 255, 255, 18), width=1)

    # Skyline: Baku landmarks as silhouettes.
    base = 690
    draw.rectangle((0, base, width, height), fill=(5, 9, 15, 235))
    for x in range(0, width, 110):
        h = random.randint(70, 170)
        draw.rectangle((x, base - h, x + random.randint(60, 105), base), fill=(7, 13, 21, 242))
    draw_maiden_tower(draw, 300, base - 265, 1.0, (9, 15, 20, 255), (225, 199, 112, 96))
    draw_flame_towers(draw, 1760, base - 335, 1.0, (7, 12, 18, 255), (51, 214, 205, 110))
    draw.polygon([(960, base), (1120, base - 140), (1280, base), (1200, base), (1120, base - 72), (1040, base)], fill=(8, 14, 20, 255))
    draw.line((920, base - 4, 1320, base - 4), fill=(255, 68, 93, 105), width=4)
    draw.line((0, base + 2, width, base + 2), fill=(51, 214, 205, 92), width=3)

    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=120, threshold=3))
    img.save(f"{ASSET_DIR}/axtar-caspian-skyline.png", quality=94)


def thumbnail(filename, palette, motif):
    width, height = 1180, 760
    img = gradient((width, height), palette).convert("RGBA")
    img = add_noise(img, 10)
    draw = ImageDraw.Draw(img, "RGBA")

    for i in range(18):
        x = random.randint(-120, width)
        y = random.randint(0, height)
        draw.line((x, y, x + random.randint(150, 420), y - random.randint(35, 130)), fill=(255, 255, 255, random.randint(16, 42)), width=random.randint(1, 4))

    if motif == "food":
        draw.polygon([(0, 520), (width, 430), (width, height), (0, height)], fill=(8, 13, 18, 202))
        for x in range(120, width, 180):
            draw.rectangle((x, 390, x + 88, 610), fill=(12, 18, 24, 230))
            draw.polygon([(x - 8, 390), (x + 44, 320), (x + 96, 390)], fill=(12, 18, 24, 230))
        draw.ellipse((430, 300, 760, 630), outline=(244, 205, 92, 180), width=12)
        draw.arc((470, 345, 720, 585), start=20, end=340, fill=(255, 68, 93, 150), width=10)
    elif motif == "tea":
        draw.polygon([(0, 515), (width, 480), (width, height), (0, height)], fill=(7, 19, 15, 215))
        for x in range(-80, width, 150):
            draw.polygon([(x, 540), (x + 80, 475), (x + 160, 540), (x + 80, 605)], fill=(244, 205, 92, 76))
        draw.rounded_rectangle((410, 265, 735, 555), radius=40, outline=(51, 214, 205, 180), width=12)
        draw.arc((620, 335, 830, 515), start=-65, end=80, fill=(51, 214, 205, 180), width=12)
    elif motif == "mountain":
        draw.polygon([(0, 580), (230, 270), (410, 580)], fill=(7, 13, 18, 232))
        draw.polygon([(250, 580), (555, 190), (850, 580)], fill=(8, 15, 20, 240))
        draw.polygon([(710, 580), (980, 255), (width, 580)], fill=(7, 13, 18, 230))
        draw.line((0, 585, width, 585), fill=(87, 210, 127, 130), width=6)
        for x in range(150, width, 190):
            draw.polygon([(x, 618), (x + 42, 500), (x + 84, 618)], fill=(15, 55, 37, 230))
    elif motif == "culture":
        draw.rectangle((0, 510, width, height), fill=(8, 13, 18, 220))
        draw.polygon([(260, 510), (590, 180), (920, 510)], fill=(12, 18, 25, 230))
        draw.polygon([(355, 510), (590, 272), (825, 510)], outline=(255, 68, 93, 180), fill=None, width=9)
        for x in range(310, 870, 90):
            draw.line((x, 510, 590, 210), fill=(51, 214, 205, 82), width=3)
    elif motif == "bazaar":
        draw.rectangle((0, 470, width, height), fill=(15, 10, 16, 215))
        colors = [(51, 214, 205, 180), (255, 68, 93, 180), (87, 210, 127, 180), (244, 205, 92, 180)]
        for i, x in enumerate(range(40, width, 120)):
            draw.polygon([(x, 430), (x + 70, 310), (x + 140, 430)], fill=colors[i % len(colors)])
            draw.rectangle((x + 12, 430, x + 128, 640), fill=(8, 13, 18, 220))
    elif motif == "sea":
        draw.rectangle((0, 495, width, height), fill=(5, 22, 29, 225))
        for y in range(520, height, 28):
            draw.line((0, y, width, y + random.randint(-18, 18)), fill=(51, 214, 205, 72), width=3)
        draw.polygon([(350, 500), (500, 265), (650, 500)], fill=(8, 13, 18, 240))
        draw.polygon([(585, 500), (710, 310), (835, 500)], fill=(8, 13, 18, 235))

    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=115, threshold=3))
    img.save(f"{ASSET_DIR}/{filename}", quality=93)


save_hero()
thumbnail("narin-rooftop.png", [(0, (22, 15, 33)), (0.56, (86, 25, 32)), (1, (14, 15, 21))], "food")
thumbnail("sheki-saffron.png", [(0, (9, 31, 33)), (0.52, (70, 73, 37)), (1, (9, 16, 18))], "tea")
thumbnail("shahdag-afterdark.png", [(0, (10, 13, 28)), (0.55, (19, 75, 73)), (1, (6, 16, 18))], "mountain")
thumbnail("icheri-museum.png", [(0, (27, 13, 30)), (0.55, (35, 72, 89)), (1, (8, 12, 18))], "culture")
thumbnail("ganja-bazaar.png", [(0, (28, 19, 18)), (0.55, (71, 44, 30)), (1, (10, 14, 17))], "bazaar")
thumbnail("caspian-loop.png", [(0, (5, 22, 37)), (0.55, (10, 76, 80)), (1, (5, 12, 17))], "sea")
