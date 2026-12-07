self.onmessage = async ({ data: { lessonId, threaded } }) => {
  const emit = (type, value) => self.postMessage({ type, value });
  try {
    const url = threaded ? '../runner/threaded.mjs' : '../runner/single.mjs';
    const { default: createRunner } = await import(url);
    await createRunner({
      arguments: [lessonId],
      print(line) {
        // Emscripten's line printer can combine an unterminated final line
        // of program output with the bundled runner's completion marker.
        const marker = '__INTERVIEW_PREP_COMPLETE__';
        if (!line.endsWith(marker)) return emit('stdout', line);
        const lastLine = line.slice(0, -marker.length);
        if (lastLine) emit('stdout', lastLine);
        emit('complete');
      },
      printErr(line) { emit('stderr', line); },
      onAbort(reason) { emit('error', String(reason)); },
    });
  } catch (error) {
    emit('error', error.message);
  }
};
