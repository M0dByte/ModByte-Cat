"""Offline tests of the installer layout, shortcut and validation gates."""
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from mac_dmg import APP, ASSETS, verify_contents, verify_layout


class Installer(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.volume = Path(tmp.name)
        self.app = self.volume / APP
        self.app.mkdir()
        self.options = runpy.run_path(str(ASSETS / "settings.py"), init_globals={
            "defines": {"app": str(self.app), "assets": str(ASSETS)}
        })

    def test_artwork(self):
        self.assertEqual(self.options["files"], [str(self.app)])
        self.assertTrue(Path(self.options["icon"]).is_file())
        self.assertEqual(self.options["default_view"], "icon-view")
        self.assertIsNone(self.options["arrange_by"])
        self.assertFalse(self.options["show_toolbar"])
        if sys.platform == "darwin":
            info = subprocess.run(["tiffutil", "-info", self.options["background"]],
                                  capture_output=True, text=True, check=True)
            report = info.stdout + info.stderr
            self.assertIn("Image Width: 680 Image Length: 420", report)
            self.assertIn("Image Width: 1360 Image Length: 840", report)
            self.assertIn("Resolution: 72, 72", report)
            self.assertIn("Resolution: 144, 144", report)

    def test_real_shortcut_and_missing_background(self):
        link = self.volume / "Applications"
        link.symlink_to(self.options["symlinks"]["Applications"])
        shutil.copyfile(self.options["icon"], self.volume / ".VolumeIcon.icns")
        with self.assertRaisesRegex(ValueError, "artwork"):
            verify_contents(self.volume)
        shutil.copyfile(self.options["background"], self.volume / ".background.tiff")
        verify_contents(self.volume)
        link.unlink()
        link.symlink_to("/wrong")
        with self.assertRaisesRegex(ValueError, "shortcut"):
            verify_contents(self.volume)

    def test_layout(self):
        opts = self.options
        store = {name: {"Iloc": xy} for name, xy in opts["icon_locations"].items()}
        store["."] = {"bwsp": {"WindowBounds": str(opts["window_rect"])},
                      "icvp": {"iconSize": opts["icon_size"], "backgroundImageAlias": b"test"}}
        verify_layout(store)
        store[APP]["Iloc"] = (524, 196)
        with self.assertRaisesRegex(ValueError, "position"):
            verify_layout(store)
        store[APP]["Iloc"] = opts["icon_locations"][APP]
        del store["."]["icvp"]["backgroundImageAlias"]
        with self.assertRaisesRegex(ValueError, "background"):
            verify_layout(store)


if __name__ == "__main__":
    unittest.main(verbosity=2)
