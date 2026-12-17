"""Run from a checkout with Python Playwright and Chromium installed."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page):
    note = page.locator("#tip-note")
    expect(note).to_be_hidden()
    page.locator("#intro .primary").click()
    expect(note).to_have_attribute("data-tip", "street", timeout=30000)
    expect(page.locator(".tip-focus")).to_be_visible()
    note.locator(".ack").click()
    expect(note).to_have_attribute("data-tip", "purse")
    note.locator(".off").click()
    expect(page.locator(".tip-notice")).to_contain_text("Tips off")
    expect(page.locator(".tip-log details")).to_have_count(2)
    page.reload()
    page.locator("#cover").click()
    expect(page.locator(".tip-settings select")).to_have_value("off")
    page.locator(".tip-settings button").click()
    expect(note).to_have_attribute("data-tip", "street", timeout=30000)
    expect(page.locator(".tip-log details")).to_have_count(0)
    for name in ('street', 'purse', 'deadlines', 'seal'):
        expect(note).to_have_attribute("data-tip", name)
        expect(page.locator(".tip-focus")).to_be_visible()
        note.locator(".ack").click()
    expect(note).to_be_hidden()
    expect(page.locator(".tip-log details")).to_have_count(4)
    page.click('#boards')
    expect(note).to_be_hidden()
    page.click('[data-board="1"]')
    expect(page.locator('[data-power]')).to_have_count(2)
    page.click('#boards')
    page.click('[data-board="4"]')
    expect(note).to_be_hidden()
    page.click('#cover')
    page.select_option('.tip-settings select', 'off')
    page.click('#intro .primary')
    expect(page.locator(READY).first).to_be_visible(timeout=30000)
    for width in (320, 1280, 390):
        page.set_viewport_size({"width": width, "height": 844})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")

    def sign(mode="normal", cue=None):
        page.locator(SIGN).click()
        skip = page.locator("#skip")
        if mode == "instant":
            expect(skip).to_be_hidden(timeout=150)
        else:
            expect(skip).to_be_visible()
            if cue:
                page.wait_for_function("selector => !!document.querySelector(selector)", arg=cue, timeout=3200)
            if mode == "tap":
                page.mouse.click(20, 140)
            elif mode == "escape":
                page.keyboard.press("Escape")
            elif mode == "reduce":
                page.emulate_media(reduced_motion="reduce")
            expect(skip).to_be_hidden(timeout=3500 if mode == "normal" else 600)
        expect(page.locator("main[inert], .playing, .flying")).to_have_count(0)

    click = page.click
    expect(page.locator('.elevation')).to_have_count(12)
    expect(page.locator('[data-power]')).to_have_count(0)
    for mode in ('tap', 'escape'):
        page.select_option('#move', '-')
        sign(mode)
    click('[data-site="0"]')
    click('[data-power="N"]')
    expect(page.locator('#move')).to_have_value('NWA11')
    click('[data-undo]')
    click('[data-site="2"]')
    sign(cue='.flying .stone')
    click('[data-site="1"]')
    click('[data-power="B"]')
    expect(page.locator('#move')).to_have_value('BUA22')
    sign(cue='.lit .award')
    expect(page.locator('.lit .sealed')).to_have_count(3)
    for mode in ('reduce', 'instant'):
        page.select_option('#move', '-')
        sign(mode)
    page.reload()
    expect(page.locator('.stakes')).to_contain_text('Period 7')
    # Simulate a signed street stored before tips were added.
    ledger = page.evaluate("localStorage.getItem('midas.street.4')")
    page.evaluate("localStorage.removeItem('board.tips.MIDAS.1')")
    page.reload()
    expect(page.locator('.stakes')).to_contain_text('Period 7')
    expect(note).to_be_hidden()
    expect(page.locator('.tip-log')).to_contain_text('Privilege seals')
    assert page.evaluate("localStorage.getItem('midas.street.4')") == ledger


READY, SIGN = ".tower", "[data-sign]"


def main():
    root = Path(__file__).resolve().parents[1]
    handler = partial(Handler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            check(page)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
