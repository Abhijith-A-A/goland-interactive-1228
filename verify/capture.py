import functools
import http.server
import os
import socketserver
import threading
import time
from playwright.sync_api import sync_playwright

SITE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(SITE_DIR, "verify", "shots")
os.makedirs(OUT_DIR, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=SITE_DIR)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def check_overflow(page, label):
    metrics = page.evaluate("""() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        brokenImgs: Array.from(document.querySelectorAll('img')).filter(img => img.loading !== 'lazy' && img.naturalWidth === 0).map(i => i.src),
        allImgsCount: document.querySelectorAll('img').length
    })""")
    overflow = metrics["scrollWidth"] > metrics["clientWidth"]
    print(f"[{label}] width={metrics['clientWidth']} scrollWidth={metrics['scrollWidth']} overflow={overflow} brokenEagerImgs={metrics['brokenImgs']}")
    return overflow


def main():
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # 1. Desktop 1440x900
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
        page.on("console", lambda m: errors.append(f"CONSOLE {m.type}: {m.text}") if m.type == "error" else None)

        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(1100)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-hero.png"))
        check_overflow(page, "Desktop Hero")

        # Switch hero world to VR Arena and check
        page.click('[data-switch-world="1"]')
        page.wait_for_timeout(850)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-hero-vr.png"))

        # Scroll to Worlds via nav anchor + click a hotspot
        page.click('a[data-nav="worlds"]')
        page.wait_for_timeout(800)
        page.locator('.journey-frame.is-active .hotspot').first.click(force=True)
        page.wait_for_timeout(350)
        popover_visible = page.locator("#hotspot-popover").is_visible()
        print("[Desktop Hotspot] popover_visible:", popover_visible)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-worlds.png"))

        # Scroll to Range via nav anchor + start playable round
        page.click('a[data-nav="range"]')
        page.wait_for_timeout(750)
        page.click("#start-range-btn")
        page.wait_for_timeout(900)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-range.png"))

        # Scroll to Gallery via nav anchor + check all images loaded
        page.click('a[data-nav="gallery"]')
        page.wait_for_timeout(750)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-gallery.png"))

        # Verify zero broken images across page after scrolling
        broken_all = page.evaluate("""() => Array.from(document.querySelectorAll('img')).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)""")
        print("[Desktop Images] broken:", broken_all)

        # Scroll to Bowling Simulator + roll
        page.locator("#bowling-sim").scroll_into_view_if_needed()
        page.wait_for_timeout(600)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-bowling.png"))

        # Scroll to Planner + toggle Loft
        page.locator("#planner").scroll_into_view_if_needed()
        page.wait_for_timeout(650)
        page.click('[data-activity="loft"]')
        page.wait_for_timeout(450)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-planner.png"))
        check_overflow(page, "Desktop Scrolled")

        # Open Design Tokens Inspector
        page.click("#open-tokens-btn")
        page.wait_for_timeout(350)
        page.screenshot(path=os.path.join(OUT_DIR, "desktop-tokens.png"))
        page.keyboard.press("Escape")
        ctx.close()

        # 2. Tablet 768x1024
        tctx = browser.new_context(viewport={"width": 768, "height": 1024})
        tpage = tctx.new_page()
        tpage.goto(url, wait_until="networkidle")
        tpage.wait_for_timeout(1000)
        tpage.screenshot(path=os.path.join(OUT_DIR, "tablet-hero.png"))
        check_overflow(tpage, "Tablet Hero")
        tctx.close()

        # 3. Mobile 390x844
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mpage = mctx.new_page()
        mpage.goto(url, wait_until="networkidle")
        mpage.wait_for_timeout(1000)
        mpage.screenshot(path=os.path.join(OUT_DIR, "mobile-hero.png"))
        check_overflow(mpage, "Mobile Hero")
        mpage.locator("#planner").scroll_into_view_if_needed()
        mpage.wait_for_timeout(700)
        mpage.screenshot(path=os.path.join(OUT_DIR, "mobile-planner.png"))
        check_overflow(mpage, "Mobile Planner")
        mctx.close()

        browser.close()

    httpd.shutdown()
    print(f"Total console/page errors: {len(errors)}")
    for e in errors:
        print("  ", e)


if __name__ == "__main__":
    main()
