self.onmessage = async ({ data: { lessonId, threaded } }) => {
  const emit = (type, value) => self.postMessage({ type, value });
  try {
    const url = threaded ? '../runner/threaded.mjs' : '../runner/single.mjs';
    const { default: createRunner } = await import(url);
    await createRunner({
      arguments: [lessonId],
      print(line) {
        if (line === '__INTERVIEW_PREP_COMPLETE__') emit('complete');
        else emit('stdout', line);
      },
      printErr(line) { emit('stderr', line); },
      onAbort(reason) { emit('error', String(reason)); },
    });
  } catch (error) {
    emit('error', error.message);
  }
};
