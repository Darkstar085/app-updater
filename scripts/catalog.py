#!/usr/bin/env python3
"""Build the platform-aware app catalog for GitHub Pages."""

from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from release_config import PLATFORM_RELEASES, platform_specs

ROOT = Path(__file__).resolve().parents[1]
APPS_FILE = ROOT / "apps.json"
VERSIONS_FILE = ROOT / "latest-versions.json"
OUTPUT_FILE = ROOT / "site" / "data" / "apps.json"

CATEGORIES = {
    "ABDownloadManager": "Downloads", "Quantum_Download_Manager": "Downloads",
    "Ytdlnis": "Downloads", "LocalSend": "File sharing",
    "Acode": "Development", "CpuInfo": "System", "Magisk": "System",
    "Shizuku": "System", "Termux": "Development", "VisualCodeSpace": "Development",
    "XedEditor": "Development", "Bitwarden": "Security", "Aegis": "Security",
    "DuckDuckGo": "Browsers", "Cromite": "Browsers", "IceravenBrowser": "Browsers",
    "ThunderbirdAndroid": "Communication", "NopeRemote": "Utilities",
    "ConverterNOW": "Utilities", "WeatherMaster": "Weather", "BreezyWeather": "Weather",
    "OrganicMaps": "Maps", "ImageToolbox": "Photos", "ReFra": "Photos",
    "GooglePhotos": "Photos", "Arcticons": "Personalization", "DeltaIcons": "Personalization",
    "Fossify_Calculator": "Utilities", "Fossify_Keyboard": "Utilities",
    "Fossify_MusicPlayer": "Music", "Fossify_Notes": "Productivity",
    "Fossify_VoiceRecorder": "Audio", "Gramophone": "Music", "OuterTune": "Music",
    "Pixelplay": "Music", "PhonographPlus": "Music", "RetroMusicPlayer": "Music",
    "SpotiFLAC": "Music", "SimpMusic": "Music", "Symphony": "Music",
    "LibreTube": "Video", "Morphe_YouTube": "Video", "Morphe_YTMusic": "Music",
    "Downly": "Downloads", "MisterDownloadManager": "Downloads",
    "SpeedIndicator": "System", "Kudu": "System", "AmarokHider": "System",
    "LTECleanerFOSS": "System", "MicroG_RE": "System", "Morphe_MicroG": "System",
    "Morphe_Manager": "System", "Sdmaid": "System", "Ventoy": "System",
    "WinMemoryCleaner": "System",
    "Cherrygram": "Communication", "Momogram": "Communication",
    "Nekogram": "Communication", "Twitter": "Communication",
    "Florisboard": "Utilities", "Flip2DND": "Utilities", "Omni": "Utilities",
    "PrismFileExplorer": "Utilities", "Filee": "Utilities",
    "Mornye": "Music", "Sonora": "Music",
    "LibreCuts": "Video", "Recordly": "Video", "Playora": "Video",
    "Superiorwalls": "Personalization", "Wallora": "Personalization",
    "MoeList": "Productivity",
}


LOGO_CANDIDATES = (
    ".github/icon.png",
    ".github/logo.png",
    ".github/assets/icon.png",
    ".github/assets/logo.png",
    "fastlane/metadata/android/en-US/images/icon.png",
    "metadata/en-US/images/icon.png",
    "app/src/main/res/mipmap-xxxhdpi/ic_launcher.png",
    "app/src/main/res/mipmap-xxhdpi/ic_launcher.png",
    "assets/icon.png",
    "assets/logo.png",
    "assets/images/icon.png",
    "assets/images/logo.png",
    "art/icon.png",
    "art/logo.png",
    "docs/icon.png",
    "docs/logo.png",
    "icon.png",
    "logo.png",
)

BADGE_HOSTS = ("shields.io", "badgen.net", "codecov.io", "buymeacoffee.com", "ko-fi.com", "github.com/workflows")
IMG_RE = re.compile(r'(?:!\[[^\]]*\]\(([^)\s]+)|<img[^>]+src=["\']([^"\']+)["\'])', re.IGNORECASE)


REPO_LOGOS = {
    "Arcticons-Team/Arcticons": "https://raw.githubusercontent.com/Arcticons-Team/Arcticons/HEAD/github/icon.png",
    "Darkstar085/Sonora": "https://raw.githubusercontent.com/Darkstar085/Sonora/HEAD/app/src/main/res/drawable/sonora_icon_foreground_art.webp",
    "MorpheApp/morphe-manager": "https://raw.githubusercontent.com/MorpheApp/morphe-manager/HEAD/assets/morphe_logo_with_frame.svg",
    "Nekogram/Nekogram": "https://raw.githubusercontent.com/Nekogram/Nekogram/HEAD/TMessagesProj/src/main/ic_launcher-playstore.png",
    "PBhadoo/QDM": "https://raw.githubusercontent.com/PBhadoo/QDM/HEAD/build/icon.png",
    "RikkaApps/Shizuku": "https://raw.githubusercontent.com/RikkaApps/Shizuku/HEAD/manager/src/main/res/mipmap-xxhdpi/ic_launcher.png",
    "Visual-Code-Space/Visual-Code-Space": "https://raw.githubusercontent.com/Visual-Code-Space/Visual-Code-Space/HEAD/images/ic_launcher.png",
    "WSTxda/MicroG-RE": "https://raw.githubusercontent.com/WSTxda/MicroG-RE/HEAD/play-services-core/src/main/res/mipmap-xhdpi/ic_launcher.webp",
    "amir1376/ab-download-manager": "https://raw.githubusercontent.com/amir1376/ab-download-manager/HEAD/desktop/app/icons/icon.png",
    "dic1911/Momogram": "https://raw.githubusercontent.com/dic1911/Momogram/HEAD/TMessagesProj/src/main/ic_launcher-playstore.png",
    "fork-maintainers/iceraven-browser": "https://raw.githubusercontent.com/fork-maintainers/iceraven-browser/HEAD/app/src/main/ic_launcher-web.webp",
    "organicmaps/organicmaps": "https://raw.githubusercontent.com/organicmaps/organicmaps/HEAD/android/app/ic_launcher-playstore.png",
    "thunderbird/thunderbird-android": "https://raw.githubusercontent.com/thunderbird/thunderbird-android/HEAD/images/thunderbird/logo.svg",
    "topjohnwu/Magisk": "https://raw.githubusercontent.com/topjohnwu/Magisk/HEAD/docs/images/logo.png",
}


def resolve_repo_logo(repo: str) -> str:
    """Return the first reachable app icon URL in the repo, or the owner's GitHub avatar."""
    if repo in REPO_LOGOS:
        return REPO_LOGOS[repo]
    owner = repo.split("/")[0]
    for path in LOGO_CANDIDATES:
        url = f"https://raw.githubusercontent.com/{repo}/HEAD/{path}"
        try:
            req = Request(url, method="HEAD", headers={"User-Agent": "app-updater"})
            with urlopen(req, timeout=3) as resp:
                if resp.status == 200:
                    return url
        except (URLError, OSError):
            continue
    return f"https://github.com/{owner}.png?size=96"


def build_catalog(apps: list[dict], versions: dict, logos: dict[str, str] | None = None) -> list[dict]:
    names = [app.get("name") for app in apps]
    if any(not isinstance(name, str) or not name.strip() for name in names):
        raise ValueError("Every app must have a non-empty name")
    if len(names) != len(set(names)):
        raise ValueError("apps.json contains duplicate app names")

    catalog = []
    for app in apps:
        repo = app.get("repo", "")
        if "/" not in repo:
            raise ValueError(f"Invalid repository for {app['name']}: {repo!r}")
        for spec in platform_specs(app):
            platform = spec["platform"]
            entry = versions.get(app["name"], {}).get(platform, {})
            version = entry.get("version", "Unknown")
            tag = PLATFORM_RELEASES[platform]["tag"]
            downloads = [
                {
                    "name": filename,
                    "url": (
                        "https://github.com/Darkstar085/app-updater/"
                        f"releases/download/{tag}/{quote(filename)}"
                    ),
                }
                for filename in entry.get("assets", [])
            ]
            catalog.append({
                "name": app["name"],
                "description": app.get("description", ""),
                "emoji": app.get("emoji", "📦"),
                "category": CATEGORIES.get(app["name"], "Utilities"),
                "platform": platform,
                "version": version,
                "repository": repo,
                "logo": (logos or {}).get(repo) or f"https://github.com/{repo.split('/')[0]}.png?size=96",
                "downloads": downloads,
            })
    return sorted(catalog, key=lambda item: (item["name"].casefold(), item["platform"]))


def main() -> None:
    apps = json.loads(APPS_FILE.read_text(encoding="utf-8"))
    apps = [app for app in apps if app.get("enabled", True)]
    versions = json.loads(VERSIONS_FILE.read_text(encoding="utf-8")) if VERSIONS_FILE.exists() else {}
    repos = sorted({app["repo"] for app in apps if "/" in app.get("repo", "")})
    with ThreadPoolExecutor(max_workers=12) as pool:
        logos = dict(zip(repos, pool.map(resolve_repo_logo, repos)))
    catalog = build_catalog(apps, versions, logos=logos)
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {OUTPUT_FILE.relative_to(ROOT)} with {len(catalog)} app/platform entries")


if __name__ == "__main__":
    main()
