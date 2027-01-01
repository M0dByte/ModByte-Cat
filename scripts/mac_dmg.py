"""Assemble and inspect the distribution image on the macOS Actions runner."""
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

ASSETS = Path(__file__).resolve().parents[1] / "src-tauri" / "dmg"
APP = "ModByte Cat.app"


def verify_layout(store):
    for name, point in [(APP, (156, 196)), ("Applications", (524, 196))]:
        if tuple(store[name]["Iloc"]) != point:
            raise ValueError(f"Wrong Finder position for {name}")
    bounds = [int(i) for i in re.findall(r"-?\d+", store["."]["bwsp"]["WindowBounds"])]
    if bounds[-2:] != [680, 420]:
        raise ValueError("Wrong Finder window size")
    view = store["."]["icvp"]
    if view.get("iconSize") != 120 or not view.get("backgroundImageAlias"):
        raise ValueError("Missing Finder background or wrong icon size")


def verify_contents(volume):
    app = volume / APP
    link = volume / "Applications"
    if not app.is_dir() or app.is_symlink():
        raise ValueError("Application bundle missing")
    if not link.is_symlink() or os.readlink(link) != "/Applications":
        raise ValueError("Invalid Applications shortcut")
    if not (volume / ".VolumeIcon.icns").is_file():
        raise ValueError("Missing disk icon")
    # dmgbuild may change the background filename when copying it.
    expected = (ASSETS / "ModByte.tiff").read_bytes()
    candidates = list(volume.glob(".background*"))
    for folder in list(candidates):
        if folder.is_dir() and not folder.is_symlink():
            candidates.extend(folder.iterdir())
    if not any(not path.is_symlink() and path.is_file() and path.read_bytes() == expected
               for path in candidates):
        raise ValueError("Unexpected or absent ModByte artwork")


def create_image(app, destination, audit):
    if os.environ.get("GITHUB_ACTIONS") != "true":
        raise RuntimeError("Only the package workflow may build distribution images")
    if app.name != APP or not app.is_dir():
        raise ValueError("Unexpected bundle name")
    from ds_store import DSStore

    destination.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["dmgbuild", "-s", ASSETS / "settings.py", "-D", f"app={app}",
                    "-D", f"assets={ASSETS}", "ModByte Cat", destination], check=True)
    subprocess.run(["hdiutil", "verify", destination], check=True)
    with TemporaryDirectory(prefix="ModByte-") as directory:
        volume = Path(directory) / "disk"
        volume.mkdir()
        subprocess.run(["hdiutil", "attach", "-readonly", "-nobrowse", "-noautoopen",
                        "-mountpoint", volume, destination], check=True)
        try:
            verify_contents(volume)
            with DSStore.open(str(volume / ".DS_Store"), "r") as store:
                verify_layout(store)
            audit(volume / ".DS_Store")
            subprocess.run(["codesign", "--verify", "--strict", "--deep", volume / APP],
                           check=True)
            # Check the copied bundle without changing the runner's Applications folder.
            installed = Path(directory) / APP
            subprocess.run(["ditto", volume / APP, installed], check=True)
            subprocess.run(["diff", "-qr", volume / APP, installed], check=True)
            subprocess.run(["codesign", "--verify", "--strict", "--deep", installed],
                           check=True)
        finally:
            subprocess.run(["hdiutil", "detach", volume], check=True)
