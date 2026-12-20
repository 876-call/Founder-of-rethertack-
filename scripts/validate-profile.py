#!/usr/bin/env python3
"""Validate the public profile data and local asset references."""
import json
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
             "media/images/favicon.svg","media/images/md-eyasin-profile.png"):
    if not (root / path).is_file():
        raise SystemExit(f"FAIL: required file missing: {path}")
print(f"PASS: {len(data['projects'])} projects, {len(data['socials'])} social identities, required files present.")
