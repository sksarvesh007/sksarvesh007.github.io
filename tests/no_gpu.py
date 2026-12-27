import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--disable-webgl"])
    page = browser.new_page(viewport={"width": 390, "height": 840})
    page.goto(sys.argv[1], wait_until="domcontentloaded")
    scene = page.locator("#world")
    expect(scene).to_have_attribute("data-mode", "canvas", timeout=2500)
    expect(scene).to_have_attribute("data-ready", "true")
    assert scene.evaluate("c=>c.toDataURL().length") > 45000
    scene.press("p")
    expect(page.locator("#message")).to_contain_text("Delivered")
    print("Canvas delivery and first paint passed")
