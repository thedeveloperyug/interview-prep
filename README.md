# Interview Prep

[Open the study workspace](https://thedeveloperyug.github.io/interview-prep/)

The C++ track covers the eight supplied syllabus chapters, with 43 lessons. AI/ML and Embedded Systems provide three starter lessons each. Progress is saved in the current browser. Every lesson contains a concept diagram, a question with a worked answer, and a runnable C++ example. The C++ Visual Lab includes 147 narrated concept walkthroughs across 43 real-world scenarios. Each has playback, manual steps, and a text version. Every C++ concept includes a use case and a downloadable animated GIF. The guided photo editor example shows the main thread, two worker stacks, writes into a shared pixel buffer, and possible schedules on one or two cores. The editable photo program records each worker’s actual range and pixel writes. Run it to replay the observed order and preview its brightness changes on a photograph.

## Build locally

Verify all 49 example programs with Node.js and a C++23 compiler such as GCC 13:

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

Open <http://localhost:8000>. The playground saves edits per lesson in this browser. Unmodified examples run as bundled WebAssembly. Running modified source sends it to Compiler Explorer’s GCC 14.1 execution endpoint with C++23 and pthreads enabled. It reports compilation errors, program output and a replay of the recorded values. Programs using the observation helpers can also compile locally with `-Isite/lab`. The first run of a threaded example may reload the page so a project-scoped service worker can enable browser threads. Run from HTTPS or localhost so the worker can register.

Curriculum lives in `site/js/cpp-*.mjs` and `site/js/curriculum.mjs`. Worked examples and diagram snapshots live in `site/js/stories/`. App routes use the URL fragment so lesson links work under the repository path on GitHub Pages. To regenerate the featured GIFs and previews, serve the built site locally and run `python3 scripts/visuals.py --base http://localhost:8000` with Pillow, Playwright for Python, and its Chromium browser installed. Use `--chrome` to select an existing Chromium executable. The exporter captures the lesson player so its frames and captions match the interactive example.

## Deployment

The [Pages workflow](https://github.com/thedeveloperyug/interview-prep/actions/workflows/pages.yml) verifies the native examples, builds the WebAssembly bundle, and publishes `dist/` on pushes to `main`. It uses GitHub-hosted runners.
