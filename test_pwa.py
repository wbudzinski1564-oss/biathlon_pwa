from playwright.sync_api import sync_playwright

def run_test():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        console_errors = []
        page_errors = []
        failed_requests = []

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("requestfailed", lambda req: failed_requests.append(req.url))
        page.on("response", lambda res: failed_requests.append(res.url) if res.status == 404 else None)

        print("Navigating to PWA...")
        page.goto("https://wbudzinski1564-oss.github.io/biathlon_pwa/", wait_until="networkidle")

        print("\n--- Console Errors ---")
        for e in console_errors:
            print("  [CONSOLE ERROR]:", e)

        print("\n--- Page Errors ---")
        for pe in page_errors:
            print("  [PAGE ERROR]:", pe)

        print("\n--- Failed / 404 Requests ---")
        for fr in failed_requests:
            print("  [FAILED/404]:", fr)

        print("\nClicking all buttons...")
        buttons = page.locator("button")
        count = buttons.count()
        print(f"Found \\{count} buttons.")
        for i in range(count):
            btn = buttons.nth(i)
            txt = btn.inner_text()
            id_attr = btn.get_attribute("id") or "no-id"
            print(f"Clicking button \\{i+1}: \\{txt} (id=\\{id_attr})")
            try:
                btn.click(timeout=3000)
            except Exception as ex:
                print(f"  Error clicking button \\{i+1}: \\{ex}")

        page.wait_for_timeout(2000)
        browser.close()

if __name__ == "__main__":
    run_test()
