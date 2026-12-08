"""Check every trading lab through GitHub Pages-compatible navigation and the browser runner."""
import re
from textwrap import dedent

from playwright.sync_api import expect


APPLICATIONS = {"order-book", "tick-ring", "event-dispatch", "risk-gate", "latency-budget", "trading-session"}


def open_permanent_entry(page, base, suffix=""):
    page.goto(base + "applications/" + suffix)
    fragment = "#/cpp/applications" + ("/" + suffix.rstrip("/") if suffix else "")
    expect(page).to_have_url(re.compile(re.escape(base) + r"\?v=[a-f0-9]+" + re.escape(fragment) + "$"))


def check_beginner_guide(page, editor, lab):
    image = page.locator(".architecture-figure img")
    expect(image).to_have_attribute("src", f"./assets/trading-architecture/{lab}.svg")
    image.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('.architecture-figure img').naturalWidth > 0")

    titles = set()
    for step in range(1, 5):
        expect(page.locator(".walk-count")).to_have_text(f"Step {step} of 4")
        expect(page.locator(".walk-picture svg")).to_be_visible()
        titles.add(page.locator(".walk-title").inner_text())
        if step < 4:
            page.locator(".walk-next").click()
    assert len(titles) == 4 and "" not in titles, lab
    expect(page.locator(".walk-next")).to_be_disabled()

    # Match what the learner reads to the exact source selected by the jump.
    stops = page.locator(".source-stop")
    assert stops.count() >= 3, lab
    for stop in stops.all():
        if not stop.evaluate("details => details.open"):
            stop.locator("summary").click()
        snippet = stop.locator("pre code").text_content()
        stop.locator(".source-jump").click()
        selection = editor.evaluate("e => e.value.slice(e.selectionStart, e.selectionEnd)")
        assert selection and dedent(selection).strip() == snippet.strip(), lab

    result = page.locator(".experiment-result")
    result.locator("summary").click()
    expect(result.locator("p")).to_be_visible()
    expect(result.locator("p")).not_to_be_empty()


def check_core_exercise(page):
    choice = page.locator(".core-check button").first
    feedback = page.locator(".core-feedback")
    before = feedback.text_content()
    choice.click()
    expect(feedback).to_be_visible()
    expect(feedback).not_to_have_text(before or "")


def check_trading(page, base):
    open_permanent_entry(page, base)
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
        if lab in APPLICATIONS:
            open_permanent_entry(page, base, lab + "/")
        else:
            page.goto(base + "#/cpp/applications/" + lab + "/code")
        editor = page.locator(".code-input")
        expect(editor).to_be_visible()
        link = page.locator(".trade-detail a[download]").get_attribute("href")
        source = page.request.get(base + link.removeprefix("./"))
        assert source.ok and editor.input_value() == source.text(), lab
        page.locator(".run-button").click()
        expect(page.locator(".run-status")).to_have_text("Finished", timeout=30000)
        expect(page.locator(".output")).to_contain_text(output)
        if lab in APPLICATIONS:
            slider = page.locator(".replay-range")
            slider.focus()
            slider.press("End")
            expect(page.locator(f'.replay-host [data-graphic="{lab}"]')).to_be_visible()
            check_beginner_guide(page, editor, lab)
        else:
            check_core_exercise(page)
    open_permanent_entry(page, base, "order-book/code/")
    expect(page.locator(".code-input")).to_be_visible()
    page.goto(base + "#/cpp/interview/trading-order-book")
    page.locator("#qa-trading-order-book a").click()
    expect(page.locator(".code-input")).to_be_visible()
    expect(page).to_have_url(base + "#/cpp/applications/order-book/code")
