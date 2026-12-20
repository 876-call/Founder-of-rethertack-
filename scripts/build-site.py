#!/usr/bin/env python3
"""Create a clean public GitHub Pages artifact."""
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dist = root / "dist"

if dist.exists():
    shutil.rmtree(dist)
dist.mkdir()

for name in (
    "index.html", "404.html", "manifest.webmanifest", "profile.json",
    "sw.js", "robots.txt", "sitemap.xml", ".nojekyll"
):
    source = root / name
    if source.exists():
        shutil.copy2(source, dist / name)

for name in ("src", "media"):
    source = root / name
    if source.exists():
        shutil.copytree(source, dist / name)

print(f"PASS: built public artifact at {dist}")
