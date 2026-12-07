"""Verify concept selection, per-concept drafts and interview links on a built site."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def check(base):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("google-chrome"))
        page = browser.new_page(reduced_motion="reduce")
        try:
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
