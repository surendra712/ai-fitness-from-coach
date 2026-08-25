// angle-utils.js
// One pure function: given three points, return the angle at the middle point.
// No dependency on the camera or MediaPipe - easy to test on its own.

/**
 * Calculate the angle (in degrees) formed at point b by the lines b->a and b->c.
 * Each point must be an object like { x: number, y: number }.
 */
function calculateAngle(a, b, c) {
  const vectorBA = { x: a.x - b.x, y: a.y - b.y };
  const vectorBC = { x: c.x - b.x, y: c.y - b.y };

  const dotProduct = vectorBA.x * vectorBC.x + vectorBA.y * vectorBC.y;
  const magnitudeBA = Math.sqrt(vectorBA.x ** 2 + vectorBA.y ** 2);
  const magnitudeBC = Math.sqrt(vectorBC.x ** 2 + vectorBC.y ** 2);

  if (magnitudeBA === 0 || magnitudeBC === 0) {
    return 0; // avoid dividing by zero if a landmark is missing
  }

  let cosineAngle = dotProduct / (magnitudeBA * magnitudeBC);
  cosineAngle = Math.min(1, Math.max(-1, cosineAngle)); // keep in valid range

  const angleInRadians = Math.acos(cosineAngle);
  return angleInRadians * (180 / Math.PI);
}
