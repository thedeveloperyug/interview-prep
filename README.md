# Interview Prep

[Open the study workspace](https://thedeveloperyug.github.io/interview-prep/)

The C++ track has nine chapters, including applied lessons from CPP-Notes on importing records, inventory service design and interview algorithms. Each of its 156 concepts has a selectable, editable example, a worked use case and a downloadable animation. The AI/ML and Embedded starter tracks also have an example for each concept. Open a concept title to run it or expand **Show C++ code** to read it in place. Each program keeps its own browser draft.

[C++ Interview Preparation](https://thedeveloperyug.github.io/interview-prep/#/cpp/interview) collects the CPP-Notes question bank, coding exercises, design follow-ups and the course’s C++ review questions. Search or filter the bank, reveal an answer and follow its link to a related program.

Selected animations show a photo editor, parcel scanner, printer and route map. The thread, parcel and printer examples also replay observations made by the running code. The guided walkthrough uses an authored scenario. The run replay uses the current program’s observations and output.

## Build locally

Verify the lesson and concept programs with Node.js and a C++23 compiler such as GCC 13:

```bash
node scripts/build.mjs --native-only
```

Build the static site with the same Emscripten version used by GitHub Actions:

```bash
docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/src" -w /src emscripten/emsdk:4.0.10 node scripts/build.mjs
python3 -m venv .build/diagram-tools
.build/diagram-tools/bin/pip install -r scripts/diagram-requirements.txt
.build/diagram-tools/bin/python scripts/concept_gifs.py
python3 -m http.server --bind 127.0.0.1 --directory dist 8000
```

Open <http://localhost:8000>. The playground saves edits per lesson in this browser. Most unmodified examples run as bundled WebAssembly. The parallel execution policy and jthread cancellation examples run on Compiler Explorer, as indicated beside Run. Running modified source sends it to Compiler Explorer’s GCC 14.1 execution endpoint with C++23 and pthreads enabled. It reports compilation errors, program output and a replay of the recorded values. Programs using the observation helpers can also compile locally with `-Isite/lab`. The first run of a threaded example may reload the page so a project-scoped service worker can enable browser threads. Run from HTTPS or localhost so the worker can register.

Curriculum lives in `site/js/cpp-*.mjs` and `site/js/curriculum.mjs`. Concept programs live in `site/js/examples/`. Worked examples and diagram snapshots live in `site/js/stories/`. App routes use the URL fragment so lesson links work under the repository path on GitHub Pages. To regenerate the featured GIFs and previews, serve the built site locally and run `python3 scripts/visuals.py --base http://localhost:8000` with Pillow, Playwright for Python, and its Chromium browser installed. Use `--chrome` to select an existing Chromium executable. The exporter captures the lesson player so its frames and captions match the interactive example.

## Deployment

The [Pages workflow](https://github.com/thedeveloperyug/interview-prep/actions/workflows/pages.yml) verifies the native examples, builds the WebAssembly bundle, and publishes `dist/` on pushes to `main`. It uses GitHub-hosted runners.
