#!/usr/bin/env python3
"""Validate every skill in skills/ and build one ZIP per skill into dist/.

Usage: python3 scripts/package.py
Each ZIP contains the skill folder as its root, which is the layout Claude expects on upload.
"""
import os
import re
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILLS_DIR = os.path.join(ROOT, "skills")
DIST_DIR = os.path.join(ROOT, "dist")
FRONTMATTER = re.compile(r"\A---\nname: (.+)\ndescription: (.+)\n---\n")


def validate(skill_dir, name):
    path = os.path.join(skill_dir, "SKILL.md")
    if not os.path.isfile(path):
        return f"{name}: missing SKILL.md"
    with open(path, encoding="utf-8") as f:
        match = FRONTMATTER.match(f.read())
    if not match:
        return f"{name}: SKILL.md must start with name and description frontmatter"
    if match.group(1).strip() != name:
        return f"{name}: folder name does not match the name field ({match.group(1).strip()})"
    description = match.group(2).strip()
    if re.search(r"<[^>]*>", description):
        return f"{name}: description must not contain angle-bracket tags (the uploader rejects them as XML)"
    if len(description) > 1024:
        return f"{name}: description is {len(description)} characters, the limit is 1024"
    return None


def main():
    os.makedirs(DIST_DIR, exist_ok=True)
    names = sorted(
        d for d in os.listdir(SKILLS_DIR)
        if os.path.isdir(os.path.join(SKILLS_DIR, d))
    )
    errors = [e for e in (validate(os.path.join(SKILLS_DIR, n), n) for n in names) if e]
    if errors:
        print("\n".join(errors))
        sys.exit(1)
    for name in names:
        src = os.path.join(SKILLS_DIR, name)
        out = os.path.join(DIST_DIR, name + ".zip")
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            for folder, _, files in os.walk(src):
                for file in sorted(files):
                    full = os.path.join(folder, file)
                    z.write(full, os.path.relpath(full, SKILLS_DIR))
        print(f"built {os.path.relpath(out, ROOT)}")


if __name__ == "__main__":
    main()
