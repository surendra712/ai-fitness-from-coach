// config.js
// Every tunable number used by the rep-counting and form-checking logic
// lives here so it's easy to find and adjust after testing.

const CONFIG = {
  // Knee angle (degrees) below which we say the person has gone "down".
  // This is deliberately a bit generous so that even a shallow squat
  // still registers as one rep (it just may get flagged for depth below).
  DOWN_ANGLE_THRESHOLD: 110,

  // Knee angle (degrees) above which we say the person is back "up"
  // (crossing this after being "down" is what counts as one rep)
  UP_ANGLE_THRESHOLD: 160,

  // Stricter "good form" bar: if the knee angle never dropped below this
  // during the rep, the squat is flagged as not deep enough.
  // Must stay LOWER than DOWN_ANGLE_THRESHOLD, otherwise every counted
  // rep would automatically pass the depth check and this would never fire.
  MIN_DEPTH_ANGLE: 90,

  // How many consecutive frames a threshold must hold before we
  // trust it (avoids false triggers from single-frame jitter)
  DEBOUNCE_FRAMES: 2,

  // How far inward (as a fraction of hip-to-ankle horizontal distance)
  // the knee is allowed to drift before we call it "knee valgus"
  KNEE_VALGUS_THRESHOLD: 0.15,
};
