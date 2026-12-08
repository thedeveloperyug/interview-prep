"""Check every trading lab through GitHub Pages-compatible navigation and the browser runner."""
from playwright.sync_api import expect


def check_trading(page, base):
    page.goto(base + "#/cpp/applications")
    expect(page.locator(".trade-card")).to_have_count(6)
    expect(page.locator(".trade-areas a")).to_have_count(8)
    expected = {
        "order-book": "Asks [103 x 2 #2]",
        "tick-ring": "Malformed 1, dropped 1",
        "event-dispatch": "midpoint 103.5 wide alerts 1",
        "risk-gate": "10,000 simulated arrivals: 30 accepted",
        "latency-budget": "Local p99 4770 ns",
        "trading-session": "Hold for snapshot",
        "lifetime": "After reader exits 1",
        "dispatch-types": "Variant feed 102",
        "mpmc": "Combined consumer total 48",
        "move-feed": "Take ownership of XYZ",
        "compile-dispatch": "Half-tick venue accepts 1",
        "locality": "Flat quantity 6",
        "checked-wire": "Quantity overflow rejected",
        "modern-packet": "ABC quantity 4 recorded total 4",
    }
    for lab, output in expected.items():
        page.goto(base + "#/cpp/applications/" + lab + "/code")
        editor = page.locator(".code-input")
        expect(editor).to_be_visible()
        link = page.locator(".trade-detail a[download]").get_attribute("href")
        source = page.request.get(base + link.removeprefix("./"))
        assert source.ok and editor.input_value() == source.text(), lab
        page.locator(".run-button").click()
        expect(page.locator(".run-status")).to_have_text("Finished", timeout=30000)
        expect(page.locator(".output")).to_contain_text(output)
        if page.locator(".trade-walk-head").count():
            slider = page.locator(".replay-range")
            slider.focus()
            slider.press("End")
            expect(page.locator(f'.replay-host [data-graphic="{lab}"]')).to_be_visible()
            page.locator(".walk-next").click()
            expect(page.locator(".walk-count")).to_contain_text("Step 2")
    page.goto(base + "#/cpp/interview/trading-order-book")
    page.locator("#qa-trading-order-book a").click()
    expect(page.locator(".code-input")).to_be_visible()
    expect(page).to_have_url(base + "#/cpp/applications/order-book/code")
