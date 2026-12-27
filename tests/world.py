"""Smoke test desktop, keyboard, touch and print export."""

import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(
        viewport={"width": 1440, "height": 950}, has_touch=True, reduced_motion="reduce"
    )
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(sys.argv[1], wait_until="domcontentloaded")
    world = page.locator("#world")
    expect(world).to_have_attribute("data-ready", "true", timeout=5000)
    page.wait_for_function("document.querySelector('#world').toDataURL().length>70000")
    b = world.bounding_box()
    x, y, w, h = [b[k] for k in ("x", "y", "width", "height")]
    page.mouse.move(x + w * 0.442, y + h * 0.51)
    page.mouse.down()
    page.mouse.move(x + w * 0.69, y + h * 0.4, steps=4)
    page.mouse.up()
    expect(page.locator("#message")).to_contain_text("Delivered")
    expect(page.locator("#letter")).to_be_visible(timeout=1500)
    world.press("f")
    expect(page.locator("#message")).to_contain_text("flower")
    world.press("r")
    expect(page.locator("#message")).to_contain_text("Rain")
    world.press("p")
    expect(page.locator("#message")).to_contain_text("Delivered")
    with page.expect_download() as dl:
        page.locator("#save").click()
    assert dl.value.path().stat().st_size > 20000
    for width in [320, 390, 768, 1024, 1440]:
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
        page.locator("#keys").tap()
        expect(page.locator("#help")).to_be_visible()
        page.keyboard.press("Escape")
    page.locator(".filter button").nth(1).tap()
    expect(page.locator(".project:visible")).to_have_count(3)
    assert not errors, errors
    print("World, responsive layout, keyboard, export and project filters passed")
