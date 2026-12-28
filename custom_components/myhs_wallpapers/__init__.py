"""Authenticated local wallpaper gallery for MYHS appearance."""
from __future__ import annotations

import base64
import binascii
from io import BytesIO
from pathlib import Path
import re
from urllib.parse import quote
from uuid import uuid4

import voluptuous as vol
from homeassistant.components import websocket_api

DOMAIN = "myhs_wallpapers"
CATEGORIES = {"nature": "nature", "city": "cities", "abstract": "abstract", "own": "own"}
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}
VARIANTS = {
    "portrait": "portrait", "landscape": "landscape", "hochkant": "portrait",
    "querformat": "landscape", "mobile": "portrait", "phone": "portrait",
    "tablet": "landscape", "vertical": "portrait", "horizontal": "landscape",
}
MARKER = re.compile(r"[\s_-]+(" + "|".join(VARIANTS) + r")$", re.I)
GENERATED = re.compile(r"myhs-[a-f0-9]{32}-[a-zA-Z0-9_-]{1,60}\.webp\Z")
MAX_BYTES = 5 * 1024 * 1024


def _root(hass):
    return Path(hass.config.path("www", "wallpapers"))


def _ensure(root):
    root.mkdir(parents=True, exist_ok=True)
    if root.is_symlink():
        raise ValueError("Wallpaper folder must not be a symlink")
    for folder in CATEGORIES:
        child = root / folder
        if child.is_symlink():
            raise ValueError("Wallpaper category must not be a symlink")
        child.mkdir(exist_ok=True)


def _file_variant(path, folder):
    """Recognize 'cities-01 - Los Angeles - landscape.jpg', suffixes, and subfolders."""
    stem = path.stem
    match = MARKER.search(stem)
    variant = VARIANTS.get(match.group(1).lower()) if match else None
    if match:
        stem = stem[:match.start()].rstrip(" _-")
    if not variant and path.parent != folder:
        variant = VARIANTS.get(path.parent.name.lower())
    return stem or path.stem, variant or "default"


def _gallery(root):
    _ensure(root)
    groups = {}
    folders = list(CATEGORIES.items())
    # Compatibility with older installations using 'cities'.
    if (root / "cities").is_dir():
        folders.append(("cities", "cities"))
    for dirname, category in folders:
        folder = root / dirname
        if folder.is_symlink():
            continue
        paths = list(folder.iterdir())
        for sub in sorted(folder.iterdir()):
            if sub.is_dir() and not sub.is_symlink() and sub.name.lower() in VARIANTS:
                paths.extend(sub.iterdir())
        for path in sorted(paths, key=lambda p: p.as_posix().casefold()):
            if path.is_symlink() or not path.is_file() or path.suffix.lower() not in EXTENSIONS:
                continue
            stem, variant = _file_variant(path, folder)
            generated = bool(GENERATED.fullmatch(path.name)) and dirname == "own" and path.parent == folder
            key = f"{category}/{stem.casefold()}"
            if generated:
                stem = re.sub(r"^myhs-[a-f0-9]{32}-", "", stem).replace("_", " ")
            entry = groups.setdefault(key, {"id": key, "category": category, "name": re.sub(r"^(?:cities|city|nature|abstract)[-_]\d+\s*-\s*", "", stem, flags=re.I), "variants": {}})
            url = "/local/wallpapers/" + quote(path.relative_to(root).as_posix(), safe="/")
            entry["variants"].setdefault(variant, url)
            if generated:
                entry["filename"] = path.name
    return sorted(groups.values(), key=lambda x: (x["category"], x["name"].casefold()))


def _upload(root, name, data):
    from PIL import Image, ImageOps

    _ensure(root)
    if len(data) > (MAX_BYTES * 4 // 3 + 8):
        raise ValueError("Image is too large (5 MB)")
    content = base64.b64decode(data, validate=True)
    if not content or len(content) > MAX_BYTES:
        raise ValueError("Image is too large or empty")
    try:
        source_image = Image.open(BytesIO(content))
    except Image.DecompressionBombError as err:
        raise ValueError("Image resolution is too large") from err
    with source_image as source:
        if source.format not in {"JPEG", "PNG", "WEBP", "GIF", "AVIF"}:
            raise ValueError("Unsupported image format")
        if source.width * source.height > 16_000_000:
            raise ValueError("Image resolution is too large")
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
        output = BytesIO()
        image.save(output, "WEBP", quality=90)
    label = re.sub(r"[^a-zA-Z0-9_-]", "_", Path(name).stem)[:60].strip("_-") or "foto"
    filename = f"myhs-{uuid4().hex}-{label}.webp"
    with (root / "own" / filename).open("xb") as file:
        file.write(output.getvalue())
    return next(x for x in _gallery(root) if x.get("filename") == filename)


def _delete(root, filename):
    _ensure(root)
    if not GENERATED.fullmatch(filename):
        raise ValueError("Only images uploaded through MYHS can be deleted here")
    path = root / "own" / filename
    if path.is_symlink() or not path.is_file():
        raise ValueError("Image not found")
    path.unlink()


@websocket_api.websocket_command({vol.Required("type"): "myhs_wallpapers/list"})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    try:
        result = await hass.async_add_executor_job(_gallery, _root(hass))
    except (OSError, ValueError):
        connection.send_error(msg["id"], "wallpaper_error", "Wallpaper folder is not accessible")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({
    vol.Required("type"): "myhs_wallpapers/upload",
    vol.Required("name"): vol.All(str, vol.Length(min=1, max=200)),
    vol.Required("data"): vol.All(str, vol.Length(max=MAX_BYTES * 4 // 3 + 8)),
})
@websocket_api.async_response
async def ws_upload(hass, connection, msg):
    if not connection.user.is_admin:
        connection.send_error(msg["id"], "unauthorized", "Administrator required")
        return
    try:
        result = await hass.async_add_executor_job(_upload, _root(hass), msg["name"], msg["data"])
    except (OSError, ValueError, binascii.Error):
        connection.send_error(msg["id"], "wallpaper_error", "Bild ungültig oder nicht speicherbar")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({
    vol.Required("type"): "myhs_wallpapers/delete",
    vol.Required("filename"): vol.All(str, vol.Length(max=120)),
})
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    if not connection.user.is_admin:
        connection.send_error(msg["id"], "unauthorized", "Administrator required")
        return
    try:
        await hass.async_add_executor_job(_delete, _root(hass), msg["filename"])
    except (OSError, ValueError):
        connection.send_error(msg["id"], "wallpaper_error", "Bild konnte nicht entfernt werden")
        return
    connection.send_result(msg["id"])


async def async_setup(hass, config):
    await hass.async_add_executor_job(_ensure, _root(hass))
    for command in (ws_list, ws_upload, ws_delete):
        websocket_api.async_register_command(hass, command)
    return True
