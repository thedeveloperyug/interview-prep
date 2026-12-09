"""Verify concept selection, per-concept drafts and interview links on a built site."""
from functools import partial
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from check_trading import check_trading
from check_track_films import check_track_films


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def check_infographic_assets():
    directory = Path("dist/infographics")
    manifest = json.loads((directory / "index.json").read_text())
    entries = manifest["entries"]
    assert manifest["revision"] == "concept-scenes-v2"
    assert len(manifest["diagramKinds"]) == 9
    assert len({entry["story"] for entry in entries}) == len(entries)
    assert sum(e["track"] == "cpp" for e in entries) == 156
    assert sum(e["track"] == "os" for e in entries) == 66
    assert len(entries) == manifest["conceptCount"] > 0
    assert len({entry["lesson"] for entry in entries}) == manifest["lessonCount"]
    paths = {entry[version] for entry in entries for version in ("wide", "mobile")}
    assert len(paths) == manifest["imageCount"] == 2 * len(entries)
    svg = "{http://www.w3.org/2000/svg}"
    for entry in entries:
        for version, width in (("wide", "1120"), ("mobile", "560")):
            root = ET.parse(directory / entry[version]).getroot()
            assert root.tag == svg + "svg" and root.get("width") == width
            assert root.get("data-guide-revision") == manifest["revision"]
            assert root.get("data-diagram-kind") == entry["diagramKind"]
            assert int(root.get("height")) > 200
            assert root.find(svg + "title").text.startswith(entry["name"])
            assert len(root.findall(".//" + svg + "text")) >= 15
    print(f"Verified {len(paths)} infographic SVG files for {manifest['conceptCount']} concepts.")


def check(base):
    check_infographic_assets()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("google-chrome"))
        page = browser.new_page(reduced_motion="reduce")
        try:
            page.goto(base + "#/cpp/lesson/communication")
            explanations = page.locator(".concept-explanation")
            expect(explanations).to_have_count(3)
            for i in range(3):
                card = explanations.nth(i)
                expect(card.locator("p")).to_have_count(3)
                expect(card.locator(".concept-explanation-label")).to_have_text(
                    ["In simple terms", "Example", "Technical details"]
                )
            expect(explanations.nth(0)).to_contain_text("reacquires the mutex")
            expect(explanations.nth(1)).to_contain_text("three permits")
            expect(explanations.nth(2)).to_contain_text("std::barrier")
            expect(page.locator(".concept-code-links a")).to_have_count(3)
            images = page.locator(".concept-infographic img")
            expect(images).to_have_count(3)
            images.first.scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('.concept-infographic img').naturalWidth === 1120")
            expect(page.locator(".infographic-actions a[download]")).to_have_count(6)
            guide = page.request.get(base + "infographics/communication-1.svg")
            assert guide.ok
            for phrase in ("P17", "notify_one()", "predicate", "mutex"):
                assert phrase in guide.text()
            page.set_viewport_size({"width": 390, "height": 844})
            images.first.scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('.concept-infographic img').naturalWidth === 560")
            page.set_viewport_size({"width": 1280, "height": 720})

            page.goto(base + "#/os")
            expect(page.get_by_role("heading", name="Operating Systems Interview Prep")).to_be_visible()
            expect(page.locator(".chapter-card")).to_have_count(9)
            page.goto(base + "#/os/lesson/os-paging")
            expect(page.locator(".concept-explanation")).to_have_count(3)
            expect(page.locator(".concept-infographic img")).to_have_count(3)
            page.locator(".scene-select").select_option("1")
            expect(page.locator(".guided-code-link")).to_have_attribute("href", "#/os/lesson/os-paging/2/code")
            page.goto(base + "#/os/interview")
            expect(page.get_by_role("heading", name="Operating Systems Interview Preparation")).to_be_visible()
            expect(page.locator("#qa-count")).to_contain_text("66 of 66")
            page.locator("#qa-search").fill("Does the offset change")
            expect(page.locator("#qa-count")).to_contain_text("1 of 66")
            page.locator(".interview-question summary").click()
            expect(page.locator(".interview-answer a")).to_have_attribute("href", "#/os/lesson/os-paging/1/code")
            page.goto(base + "#/cpp/lesson/adapters/2/code")
            title = page.locator("#playground-title")
            editor = page.locator(".code-input")
            expect(title).to_have_text("std::queue")
            queue_source = editor.input_value()
            page.locator(".run-button").click()
            expect(page.locator(".run-status")).to_have_text("Finished", timeout=20000)
            expect(page.locator(".output")).to_contain_text("Printing Report")
            editor.fill(queue_source.replace('"Report"', '"Invoice"'))

            page.locator(".scene-select").select_option("0")
            expect(title).to_have_text("std::stack")
            assert "std::stack" in editor.input_value()
            page.locator(".concept h3 a").nth(1).click()
            expect(editor).to_have_value(queue_source.replace('"Report"', '"Invoice"'))
            page.reload()
            expect(editor).to_have_value(queue_source.replace('"Report"', '"Invoice"'))

            page.goto(base + "#/cpp/interview")
            page.locator("#qa-search").fill("declaration and a definition")
            question = page.locator("#qa-notes-1")
            question.locator("summary").click()
            expect(question.locator(".interview-answer")).to_contain_text("declaration")
            question.locator("a").click()
            expect(title).to_have_text("Translation units and linking")
            # This program deliberately omits a newline at the end of stdout.
            page.locator(".run-button").click()
            expect(page.locator(".output")).to_have_text("12 minutes", timeout=20000)
            check_trading(page, base)
            check_track_films(page, base)
        finally:
            browser.close()


if __name__ == "__main__":
    handler = partial(QuietHandler, directory="dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            check(f"http://127.0.0.1:{server.server_port}/")
        finally:
            server.shutdown()
