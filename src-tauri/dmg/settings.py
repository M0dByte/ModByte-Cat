"""Finder layout in points. The background does not contain clickable icons."""
from pathlib import Path

app = Path(defines["app"])  # supplied by dmgbuild -D
assets = Path(defines["assets"])
files = [str(app)]
symlinks = {"Applications": "/Applications"}
format = "UDZO"
filesystem = "HFS+"
icon = str(assets.parent / "icons" / "simge.icns")
background = str(assets / "ModByte.tiff")
window_rect = ((160, 140), (680, 420))
icon_locations = {app.name: (156, 196), "Applications": (524, 196)}
icon_size = 120
text_size = 14
label_pos = "bottom"
default_view = "icon-view"
arrange_by = None
show_status_bar = False
show_tab_view = False
show_toolbar = False
show_pathbar = False
show_sidebar = False
show_icon_preview = False
show_item_info = False
