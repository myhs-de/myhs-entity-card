"""Filesystem tests without starting HA; WebSocket decorators are stubbed."""
import base64
import importlib.util
from io import BytesIO
from pathlib import Path
import sys
import tempfile
import types
from unittest.mock import Mock
from PIL import Image

vol = Mock()
sys.modules["voluptuous"] = vol
ws = types.SimpleNamespace(websocket_command=lambda schema: lambda f:f, async_response=lambda f:f)
sys.modules["homeassistant"] = types.ModuleType("homeassistant")
components = types.ModuleType("homeassistant.components")
components.websocket_api = ws
sys.modules["homeassistant.components"] = components
path = Path(__file__).resolve().parents[1] / "custom_components/myhs_wallpapers/__init__.py"
spec = importlib.util.spec_from_file_location("wallpaper", path)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp) / "wallpapers"
    m._ensure(root)
    assert {x.name for x in root.iterdir()} == set(m.CATEGORIES)
    for orientation in ("landscape", "portrait"):
        (root / "city" / f"cities-01 - Los Angeles - {orientation}.jpg").touch()
    (root / "nature" / "forest.jpg").touch()
    for orientation in ("landscape", "portrait"):
        (root / "abstract" / orientation).mkdir()
        (root / "abstract" / orientation / "mist.png").touch()
    (root / "nature" / "text.txt").touch()
    (root / "nature" / "link.jpg").symlink_to(root / "nature" / "forest.jpg")
    entries = m._gallery(root)
    assert len(entries) == 3, entries
    city = next(x for x in entries if x["category"] == "cities")
    assert city["name"] == "Los Angeles"
    assert len(city["variants"]) == 2
    assert city["variants"]["landscape"].endswith("cities-01%20-%20Los%20Angeles%20-%20landscape.jpg")
    assert len(next(x for x in entries if x["category"] == "abstract")["variants"]) == 2
    assert "default" in next(x for x in entries if x["category"] == "nature")["variants"]
    image = BytesIO()
    Image.new("RGB", (40, 60), (25, 100, 200)).save(image, "PNG")
    own = m._upload(root, "../../Urlaub.png", base64.b64encode(image.getvalue()).decode())
    assert own["category"] == "own"
    uploaded = root / "own" / own["filename"]
    assert uploaded.is_file()
    with Image.open(uploaded) as im:
        assert im.format == "WEBP"
        assert im.size == (40, 60)
    for filename in ["../nature/forest.jpg", "forest.jpg"]:
        try: m._delete(root, filename)
        except ValueError: pass
        else: raise AssertionError("invalid delete accepted")
    m._delete(root, own["filename"])
    assert not uploaded.exists()
    try: m._upload(root, "bad.png", "a" * 10)
    except (ValueError, OSError): pass
    else: raise AssertionError("invalid upload accepted")
print("PASS: folder creation, exact filename pairing, aliases, URL encoding, format fallback, safe upload, WebP output, delete and path validation.")
