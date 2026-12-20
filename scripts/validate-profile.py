#!/usr/bin/env python3
"""Validate the public profile data and local asset references."""
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
root = Path(__file__).resolve().parents[1]
data = json.loads((root / "profile.json").read_text(encoding="utf-8"))
required = ["identity","contact","socials","about","focus","technologies","projects",
            "journey","principles","strengths","growth","goals","values","statement"]
missing = [key for key in required if key not in data]
if missing:
    raise SystemExit(f"FAIL: missing profile sections: {missing}")
avatar = root / data["identity"].get("avatar", "")
if not avatar.is_file():
    raise SystemExit(f"FAIL: avatar file missing: {avatar}")
allowed_stages = {"active","building","concept"}
for project in data["projects"]:
    if not project.get("name") or project.get("stage") not in allowed_stages:
        raise SystemExit(f"FAIL: invalid project record: {project.get('name')}")
    for key in ("description","details","category","role","stack","roadmap","lastUpdated"):
        if key not in project:
            raise SystemExit(f"FAIL: {project['name']} is missing {key}")
for social in data["socials"]:
    url = social.get("url", "")
    if url and not url.startswith("https://"):
        raise SystemExit(f"FAIL: non-HTTPS social URL: {url}")
for path in ("index.html","manifest.webmanifest","sw.js",".nojekyll",
             "src/js/app.js","src/js/config.js","src/js/data-loader.js",
             "src/js/navigation.js","src/js/projects.js","src/js/proposal.js",
             "src/js/showcase.js","src/js/animations.js","src/js/performance.js",
             "src/css/tokens.css","src/css/base.css","src/css/layout.css",
             "src/css/components.css","src/css/sections.css","src/css/dark-theme.css",
             "src/css/responsive.css","src/css/accessibility.css",
             "media/images/favicon.svg","media/images/md-eyasin-profile.webp"):
    if not (root / path).is_file():
        raise SystemExit(f"FAIL: required file missing: {path}")

for image in (root / "media" / "images").rglob("*"):
    if not image.is_file():
        continue
    header = image.read_bytes()[:12]
    if image.suffix.lower() == ".webp" and not (header[:4] == b"RIFF" and header[8:12] == b"WEBP"):
        raise SystemExit(f"FAIL: invalid WebP image signature: {image.relative_to(root)}")
    if image.suffix.lower() == ".png" and header[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"FAIL: invalid PNG image signature: {image.relative_to(root)}")

class AuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.local_refs = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for key in ("src", "href"):
            value = attrs.get(key)
            if value and not value.startswith(("#", "http:", "https:", "mailto:", "tel:", "data:")):
                self.local_refs.append(value.split("#")[0].split("?")[0])

parser = AuditParser()
parser.feed((root / "index.html").read_text(encoding="utf-8"))
duplicates = sorted({item for item in parser.ids if parser.ids.count(item) > 1})
if duplicates:
    raise SystemExit(f"FAIL: duplicate HTML IDs: {duplicates}")
if parser.ids.count("proposal-form") != 1:
    raise SystemExit("FAIL: exactly one proposal form is required")
for ref in parser.local_refs:
    if ref and not (root / ref).exists():
        raise SystemExit(f"FAIL: missing HTML reference: {ref}")

js_dir = root / "src" / "js"
for js_file in sorted(js_dir.glob("*.js")):
    result = subprocess.run(["node", "--check", str(js_file)], capture_output=True, text=True)
    if result.returncode != 0:
        raise SystemExit(f"FAIL: JavaScript syntax {js_file.name}: {result.stderr.strip()}")

firebase_config = json.loads((root / "firebase.json").read_text(encoding="utf-8"))
if firebase_config.get("firestore", {}).get("rules") != "firestore.rules":
    raise SystemExit("FAIL: firebase.json does not reference firestore.rules")

print(f"PASS: {len(data['projects'])} projects, {len(data['socials'])} social identities, required files present.")
