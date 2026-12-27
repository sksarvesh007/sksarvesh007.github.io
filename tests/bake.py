"""Render a transparent static layer of the clay scene for non-WebGL browsers."""

from pathlib import Path
import base64
import subprocess
from playwright.sync_api import sync_playwright
import sys

extra = """
window.captureLayer=()=>{
 parcel.visible=sun.visible=cloud.visible=false
 renderer.setPixelRatio(1)
 renderer.setSize(1920,1440,false)
 Object.assign(camera,{left:-12,right:12,top:9,bottom:-9})
 camera.updateProjectionMatrix()
 draw(true)
 return canvas.toDataURL('image/webp',.92)
}
"""
bundle = subprocess.check_output(
    ["node_modules/.bin/esbuild", "--bundle", "--format=iife", "--loader=js"],
    input=(Path("valley.js").read_text() + extra).encode(),
)
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.route(
        "**/valley.min.js",
        lambda route: route.fulfill(body=bundle, content_type="text/javascript"),
    )
    page.goto(sys.argv[1])
    page.wait_for_function("window.captureLayer !== undefined")
    for _ in range(5):
        url = page.evaluate("window.captureLayer()")
        if len(url) > 120000:
            break
        page.wait_for_timeout(450)
    assert len(url) > 120000 and url.startswith("data:image/webp")
    Path("hills.webp").write_bytes(base64.b64decode(url.split(",")[1]))
