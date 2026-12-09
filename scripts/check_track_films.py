"""Exercise every illustrated C++ and OS concept through its public chapter and lesson pages."""
from collections import defaultdict
from urllib.parse import urljoin

from playwright.sync_api import expect


# Each select dispatch renders synchronously. Exercising all its options in the page
# avoids hundreds of round trips between the browser and its driver.
CHECK_LESSON = """({lesson, concepts}) => {
    const walk = document.querySelector('#walkthrough');
    const picker = walk.querySelector('.scene-select');
    const next = walk.querySelector('.next-walk');
    const prev = walk.querySelector('.prev-walk');
    const picture = () => walk.querySelector('.concept-movie svg[data-concept-film]');
    const assert = (condition, message) => {
        if (!condition) throw Error(lesson + ' / option ' + picker.value + ': ' + message);
    };
    assert(picker.options.length === concepts.length, 'concept count disagrees with manifest');
    const downloads = [];
    for (const item of concepts) {
        const number = item.concept;
        const key = lesson + '/' + number;
        picker.value = String(number - 1);
        picker.dispatchEvent(new Event('change', {bubbles:true}));
        const start = picture();
        assert(start && start.dataset.conceptFilm === key, 'wrong artwork for ' + key);
        assert(start.dataset.step === '1' && prev.disabled, 'opening frame should be first');
        assert(start.querySelector('title').textContent === item.story, 'different story from infographic');
        const title = start.getAttribute('aria-label');
        const narration = start.querySelector('desc').textContent;
        const labels = svg => [...svg.querySelectorAll('text')].map(n => n.textContent).join('|');
        const firstLabels = labels(start);
        assert(title && narration && firstLabels && !next.disabled, 'first frame is incomplete');
        const download = walk.querySelector('.save-concept[download]');
        const href = download?.getAttribute('href');
        assert(href === './films/' + lesson + '-' + number + '.gif', 'wrong download: ' + href);
        downloads.push(href);
        next.click();
        const second = picture();
        assert(second?.dataset.conceptFilm === key && second.dataset.step === '2', 'Next selected wrong frame');
        assert(second.getAttribute('aria-label') !== title, 'step title did not advance');
        assert(second.querySelector('desc').textContent !== narration, 'narration did not advance');
        assert(labels(second) !== firstLabels, 'illustrated state did not advance');
        assert(!prev.disabled, 'cannot return to first frame');
        prev.click();
        assert(picture().dataset.step === '1', 'Previous did not restore first frame');
    }
    return downloads;
}"""


def check_modes(page, base, lesson, concept=1):
    """Use real clicks and keys on a representative diagram."""
    page.goto(base + f"#/cpp/lesson/{lesson}/{concept}")
    player = page.locator("#walkthrough")
    film = player.locator(".concept-movie svg[data-concept-film]")
    expect(film).to_be_visible()
    expect(film).to_have_attribute("data-concept-film", f"{lesson}/{concept}")
    editor = page.locator(".code-input")
    expect(editor).to_be_visible()
    starter = editor.input_value()
    draft = starter + "\n// Keep this experiment while changing views."
    editor.fill(draft)
    player.locator(".walk-mode-tech").click()
    expect(editor).to_have_value(draft)
    expect(player.locator(".walk-mode-tech")).to_have_attribute("aria-pressed", "true")
    expect(film).to_be_hidden()
    expect(player.locator(".save-concept")).to_have_attribute("href", f"./diagrams/{lesson}-{concept}.gif")
    player.locator(".walk-mode-story").click()
    expect(player.locator(".walk-mode-story")).to_have_attribute("aria-pressed", "true")
    expect(film).to_be_visible()
    expect(editor).to_have_value(draft)
    page.locator(".reset-code").click()
    expect(editor).to_have_value(starter)
    details = player.locator(".trace-details")
    if not details.evaluate("(e) => e.open"):
        details.locator("summary").click()
    trace = details.locator(".trace-active")
    expect(trace).to_have_count(1)
    first_name = details.locator(".trace-name").inner_text()
    details.locator(".trace-next").click()
    expect(details.locator(".trace-count")).to_contain_text("Part 2")
    assert details.locator(".trace-name").inner_text() != first_name
    details.locator(".trace-viewport").focus()
    page.keyboard.press("ArrowLeft")
    expect(details.locator(".trace-name")).to_have_text(first_name)

    # Compare the answers against the published lesson data, never select by guessing color or position.
    checkpoint = page.evaluate(
        """async ([url, id]) => (await import(url)).default[id]""",
        [urljoin(base, "js/concept-films/checkpoints.mjs"), lesson],
    )
    assert checkpoint["concept"] == concept
    quiz = page.locator(".story-prediction")
    answers = quiz.locator(".prediction-choice")
    expect(answers).to_have_count(3)
    feedback = quiz.locator(".prediction-feedback")
    correct = checkpoint["answer"]
    answers.nth((correct + 1) % 3).click()
    expect(feedback).to_be_visible()
    wrong_response = feedback.inner_text().strip()
    assert wrong_response
    answers.nth(correct).click()
    expect(feedback).not_to_have_text(wrong_response)
    expect(feedback).to_contain_text(checkpoint["why"])


def check_track_films(page, base):
    root = base.rstrip("/") + "/"
    response = page.request.get(root + "infographics/index.json")
    assert response.ok, response.status
    groups = defaultdict(list)
    for item in response.json()["entries"]:
        if item["track"] in ("cpp", "os"):
            groups[item["track"], item["lesson"]].append(item)

    chapters = []
    known_links = {
        f"#/{track}/lesson/{lesson}/{entry['concept']}"
        for (track, lesson), entries in groups.items() for entry in entries
    }
    for track in ("cpp", "os"):
        page.goto(root + "#/" + track)
        cards = page.locator(f'.chapter-card[href^="#/{track}/chapter/"]')
        expect(cards.first).to_be_visible()
        chapters.extend(cards.evaluate_all("(links) => links.map(a => a.hash)"))
    assert len(set(chapters)) == len(chapters) == 18, chapters
    linked_concepts = []
    for chapter in chapters:
        page.goto(root + chapter)
        links = page.locator(".chapter-stories a")
        expect(links.first).to_be_visible()
        hrefs = links.evaluate_all("(links) => links.map(a => a.hash)")
        linked_concepts.extend(hrefs)
        for href in hrefs:
            assert href in known_links, (chapter, href)
        links.first.click()
        expected = hrefs[0].split("/lesson/")[-1]
        expect(page.locator("#walkthrough .concept-movie svg[data-concept-film]")).to_have_attribute(
            "data-concept-film", expected
        )

    assert len(linked_concepts) == len(set(linked_concepts)) == 222
    assert set(linked_concepts) == known_links, known_links.symmetric_difference(linked_concepts)

    all_downloads = []
    for (track, lesson), entries in groups.items():
        page.goto(root + f"#/{track}/lesson/{lesson}/1")
        start = page.locator("#walkthrough .concept-movie svg[data-concept-film]")
        expect(start).to_have_attribute("data-concept-film", lesson + "/1")
        all_downloads.extend(page.evaluate(CHECK_LESSON, {"lesson": lesson, "concepts": entries}))
    assert len(set(all_downloads)) == len(all_downloads) == 222

    # A download button must reach a graphic when served from a Pages project subpath.
    for href in [all_downloads[0], all_downloads[-1]]:
        graphic = page.request.get(urljoin(root, href))
        assert graphic.ok, (href, graphic.status)
        assert graphic.body()[:6] in (b"GIF87a", b"GIF89a"), href

    check_modes(page, root, "compilation", 3)
    original = page.viewport_size
    if original:
        try:
            page.set_viewport_size({"width": 390, "height": 844})
            check_modes(page, root, "communication", 2)
            page.goto(root + "os/lesson/os-paging/1/")
            expect(page.locator(".concept-movie svg")).to_have_attribute("data-concept-film", "os-paging/1")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        finally:
            page.set_viewport_size(original)
    print("Verified 222 concept players, 18 chapter story indexes, downloads and technical traces.")
