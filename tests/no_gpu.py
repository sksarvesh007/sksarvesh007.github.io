import io
import wave
import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--disable-webgl"])
    page = browser.new_page(color_scheme="light", viewport={"width": 390, "height": 840})
    page.goto(sys.argv[1], wait_until="domcontentloaded")
    scene = page.locator("#world")
    expect(scene).to_have_attribute("data-mode", "canvas", timeout=2500)
    expect(scene).to_have_attribute("data-ready", "true")
    assert scene.evaluate("c=>c.toDataURL().length") > 45000
    scene.press("p")
    expect(page.locator("#message")).to_contain_text("Delivered")
    print("Canvas delivery and first paint passed")
    page.locator("#theme").click(timeout=1500)
    expect(page.locator("html")).to_have_attribute("data-night", "")
    page.reload()
    expect(page.locator("#theme")).to_have_attribute("aria-pressed", "true")
    expect(scene).to_have_attribute("data-ready", "true")
    scene.press("b")
    expect(page.locator("#message")).to_contain_text("Beacon")
    page.locator(".snapshot").first.click()
    expect(page.locator("#photo")).to_be_visible()
    page.keyboard.press("Escape")

    data = io.BytesIO()
    with wave.open(data, "wb") as sample:
        sample.setparams((1, 2, 8000, 0, "NONE", ""))
        sample.writeframes(bytes(16000))
    page.locator("#clip").set_input_files(
        {"name": "silent.wav", "mimeType": "audio/wav", "buffer": data.getvalue()}
    )
    page.wait_for_function("document.querySelector('audio').duration === 1")
    page.locator("audio").evaluate("a => a.play()")
    page.wait_for_function("document.querySelector('audio').currentTime > 0")
    print("Night mode, beacon, photos and local playback passed")
