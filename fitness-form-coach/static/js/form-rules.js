// form-rules.js
// Two simple, independent checks used to flag bad squat form.
// Both are pure functions - easy to test with made-up numbers.

/**
 * Returns true if the squat was NOT deep enough.
 * minKneeAngle is the lowest knee angle reached during the rep.
 */
function isInsufficientDepth(minKneeAngle) {
  return minKneeAngle >= CONFIG.MIN_DEPTH_ANGLE;
}

/**
 * Returns true if the knee is not tracking over the ankle (a sign the
 * knee is caving inward or drifting outward during the squat).
 *
 * kneeX and ankleX are the horizontal (x) coordinates of the knee and
 * ankle landmarks on the SAME side of the body. hipWidth is the
 * horizontal distance between the left and right hip landmarks - we use
 * it as the "ruler" to judge what counts as a small vs. large deviation,
 * since it scales naturally with how close the person is to the camera.
 *
 * (Note: we normalize against hip WIDTH, not hip-to-ankle distance,
 * because for a person facing the camera the hip and ankle sit at
 * almost the same x position - that distance is close to zero and
 * unusable as a scale reference.)
 */
function isKneeValgus(kneeX, ankleX, hipWidth) {
  if (hipWidth === 0) {
    return false; // not enough data to judge
  }

  const horizontalDeviation = Math.abs(kneeX - ankleX) / hipWidth;
  return horizontalDeviation > CONFIG.KNEE_VALGUS_THRESHOLD;
}
