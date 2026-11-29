#!/usr/bin/env python3
"""Build a Telegram message from the apps and versions in updated-apps.txt."""

from __future__ import annotations

import html
import json
from collections import defaultdict
from pathlib import Path


PLATFORM_LABELS = {
    "Android": "📱 <b>Android</b>",
    "Windows": "🪟 <b>Windows</b>",
    "Linux": "🐧 <b>Linux</b>",
    "macOS": "🍎 <b>macOS</b>",
    "iOS": "📱 <b>iOS</b>",
}


def build_message(lines: list[str], emojis: dict[str, str]) -> str:
    grouped = defaultdict(list)
    for line in lines:
        if not line.strip():
            continue
        app, separator, versions = line.partition(": ")
        if not separator or not app.strip() or not versions.strip():
            raise ValueError(f"Invalid update entry: {line!r}")

        for part in versions.split(" | "):
            platforms, separator, version = part.rpartition(" v")
            if not separator or not platforms.strip() or not version.strip():
                raise ValueError(f"Invalid platform version entry: {part!r}")
            for platform in platforms.split(", "):
                if not platform.strip():
                    raise ValueError(f"Invalid platform in update entry: {part!r}")
                emoji = emojis.get(app, "📦")
                grouped[platform].append(
                    f"• {emoji} <b>{html.escape(app)}</b> <code>{html.escape(version)}</code>"
                )

    if not grouped:
        raise ValueError("Update summary is empty")

    order = ["Android", "Windows", "Linux", "macOS", "iOS"]
    order.extend(platform for platform in grouped if platform not in order)
    sections = [
        PLATFORM_LABELS.get(platform, f"📦 <b>{html.escape(platform)}</b>")
        + "\n" + "\n".join(grouped[platform])
        for platform in order if platform in grouped
    ]
    return "⚡ <b>New Builds Published</b>\n\n" + "\n\n".join(sections)


def main() -> None:
    apps = json.loads(Path("apps.json").read_text(encoding="utf-8"))
    emojis = {
        app["name"]: app.get("emoji") or "📦"
        for app in apps
        if app.get("enabled", True)
    }
    lines = Path("updated-apps.txt").read_text(encoding="utf-8").splitlines()
    Path("telegram-message.txt").write_text(
        build_message(lines, emojis), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
