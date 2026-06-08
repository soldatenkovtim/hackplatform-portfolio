#!/usr/bin/env python3
"""Fix corrupted partial substring replacements."""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FIXES = [
    ("уhourтников", "participants"),
    ("уhourтника", "participants"),
    ("уhourтнику", "participant"),
    ("уhourтником", "participant"),
    ("уhourтники", "participants"),
    ("уhourтник", "participant"),
    ("уhourтии", "participation"),
    ("уhourтия", "participation"),
    ("уhourтвовали", "participated"),
    ("уhourтвует", "participates"),
    ("Уhourтии", "Participation"),
    ("Уhourтвуйте", "Participate"),
    ("competitionsх", "competitions"),
    ("competitionsх", "competitions"),
    ("courseах", "courses"),
    ("articleх", "articles"),
    ("Ratingе", "Rating"),
    ("Blogе", "Blog"),
    ("Participantам", "Participants"),
    ("Loading error изображения", "Image loading error"),
    ("Save error изображения", "Image save error"),
    ("Save error черновика", "Draft save error"),
    ("хранorща", "storage"),
    ("загрузor", "upload"),
]

SCOPE_DIRS = ["src/widgets", "src/shared/lib", "src/app", "src/shared/ui"]

def walk_files():
    for d in SCOPE_DIRS:
        base = os.path.join(ROOT, d)
        if not os.path.isdir(base):
            continue
        for r, _, files in os.walk(base):
            for f in files:
                if f.endswith((".tsx", ".ts")):
                    yield os.path.join(r, f)

def main():
    edited = 0
    for path in walk_files():
        with open(path, "r", encoding="utf-8") as fh:
            content = fh.read()
        original = content
        for old, new in FIXES:
            content = content.replace(old, new)
        if content != original:
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(content)
            edited += 1
            print(os.path.relpath(path, ROOT))
    print(f"FIXED={edited}")

if __name__ == "__main__":
    main()
