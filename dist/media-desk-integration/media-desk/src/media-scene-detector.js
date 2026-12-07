// Shared RGB histogram detector from the canvas frame analysis node.
function describeFrame(rgb, time) {
  const histogram = new Float32Array(48);
  const pixelCount = rgb.length / 3;
  for (let index = 0; index < rgb.length; index++) {
    const position = rgb[index] * 15 / 255;
    const bin = Math.floor(position);
    const fraction = position - bin;
    const offset = index % 3 * 16;
    histogram[offset + bin] += (1 - fraction) / pixelCount;
    if (bin < 15) histogram[offset + bin + 1] += fraction / pixelCount;
  }
  return { rgb: rgb.slice(), histogram, time };
}
function frameDistance(before, after) {
  let spatialDifference = 0;
  for (let index = 0; index < before.rgb.length; index += 3) {
    spatialDifference += Math.max(
      Math.abs(before.rgb[index] - after.rgb[index]),
      Math.abs(before.rgb[index + 1] - after.rgb[index + 1]),
      Math.abs(before.rgb[index + 2] - after.rgb[index + 2])
    );
  }
  let histogramDifference = 0;
  for (let index = 0; index < before.histogram.length; index++) {
    histogramDifference += Math.abs(before.histogram[index] - after.histogram[index]);
  }
  const spatialScore = spatialDifference / (before.rgb.length / 3 * 255);
  const histogramScore = histogramDifference / 6;
  return Math.min(100, 100 * (0.75 * spatialScore + 0.25 * histogramScore));
}
function createSceneDetector(options) {
  const { method, threshold, minSceneSeconds } = options;
  if (method !== "adaptive" && method !== "content") throw new Error("\u4E0D\u652F\u6301\u7684\u5206\u955C\u68C0\u6D4B\u6A21\u5F0F");
  if (!Number.isFinite(threshold) || threshold <= 0) throw new Error("\u5206\u955C\u68C0\u6D4B\u9608\u503C\u5FC5\u987B\u5927\u4E8E 0");
  if (!Number.isFinite(minSceneSeconds) || minSceneSeconds < 0) throw new Error("\u6700\u77ED\u955C\u5934\u65F6\u957F\u4E0D\u80FD\u5C0F\u4E8E 0");
  const recentScores = [];
  const flashWindowSeconds = 0.12;
  let previousFrame;
  let previousTransition;
  let pendingBoundary;
  let lastBoundaryTime = 0;
  let finished = false;
  function requiredScore(time) {
    while (recentScores.length && recentScores[0].time < time - 1.2) recentScores.shift();
    if (method === "content") return threshold;
    const sortedScores = recentScores.map((entry) => entry.score).sort((left, right) => left - right);
    const median = sortedScores.length ? sortedScores[Math.floor(sortedScores.length / 2)] : 0;
    return Math.max(4, median) * threshold;
  }
  function emitBoundary(boundary, result) {
    lastBoundaryTime = boundary.time;
    result.push(boundary.time);
  }
  function considerTransition(transition, rightScore, result) {
    if (transition.ignored || transition.score < transition.requiredScore || transition.score <= transition.leftScore || transition.score < rightScore || transition.after.time - lastBoundaryTime < minSceneSeconds) return;
    const boundary = { time: transition.after.time, score: transition.score, before: transition.before };
    if (pendingBoundary && boundary.time - pendingBoundary.time >= minSceneSeconds) {
      emitBoundary(pendingBoundary, result);
      pendingBoundary = void 0;
    }
    if (!pendingBoundary || boundary.score > pendingBoundary.score) pendingBoundary = boundary;
  }
  function flushBoundary(time, result) {
    if (pendingBoundary && time - pendingBoundary.time >= minSceneSeconds) {
      emitBoundary(pendingBoundary, result);
      pendingBoundary = void 0;
    }
  }
  return {
    processFrame(rgb, time) {
      if (finished) throw new Error("\u5206\u955C\u68C0\u6D4B\u5DF2\u7ECF\u7ED3\u675F");
      if (!rgb.length || rgb.length % 3 !== 0) throw new Error("\u5206\u955C\u68C0\u6D4B\u9700\u8981\u5B8C\u6574\u7684 RGB24 \u5E27");
      if (!Number.isFinite(time) || time < 0) throw new Error("\u89C6\u9891\u5E27\u65F6\u95F4\u5FC5\u987B\u662F\u975E\u8D1F\u6570");
      if (previousFrame && rgb.length !== previousFrame.rgb.length) throw new Error("\u5206\u955C\u68C0\u6D4B\u5E27\u5C3A\u5BF8\u5FC5\u987B\u4E00\u81F4");
      if (previousFrame && time <= previousFrame.time) throw new Error("\u89C6\u9891\u5E27\u65F6\u95F4\u5FC5\u987B\u4E25\u683C\u9012\u589E");
      const frame = describeFrame(rgb, time);
      if (!previousFrame) {
        previousFrame = frame;
        lastBoundaryTime = time;
        return [];
      }
      const score = frameDistance(previousFrame, frame);
      const transition = {
        before: previousFrame,
        after: frame,
        score,
        requiredScore: requiredScore(time),
        leftScore: previousTransition?.score ?? 0,
        ignored: false
      };
      const result = [];
      if (pendingBoundary && time - pendingBoundary.time <= flashWindowSeconds && frameDistance(pendingBoundary.before, frame) < pendingBoundary.score * 0.3) {
        pendingBoundary = void 0;
        transition.ignored = true;
        if (previousTransition) previousTransition.ignored = true;
      }
      if (previousTransition && previousTransition.score >= previousTransition.requiredScore && time - previousTransition.after.time <= flashWindowSeconds && frameDistance(previousTransition.before, frame) < previousTransition.score * 0.3) {
        previousTransition.ignored = true;
        transition.ignored = true;
      }
      if (previousTransition) considerTransition(previousTransition, score, result);
      flushBoundary(time, result);
      recentScores.push({ time, score });
      if (recentScores.length > 180) recentScores.shift();
      previousFrame = frame;
      previousTransition = transition;
      return result;
    },
    finish() {
      if (finished) return [];
      finished = true;
      const result = [];
      if (previousTransition && minSceneSeconds === 0) considerTransition(previousTransition, 0, result);
      if (previousFrame) flushBoundary(previousFrame.time, result);
      pendingBoundary = void 0;
      previousTransition = void 0;
      previousFrame = void 0;
      recentScores.length = 0;
      return result;
    }
  };
}
export {
  createSceneDetector
};
