// rep-counter.js
// Tracks the up/down state of a squat and counts a rep every time the
// person goes down past DOWN_ANGLE_THRESHOLD and back up past UP_ANGLE_THRESHOLD.

class RepCounter {
  constructor() {
    this.state = "up";
    this.repCount = 0;
    this.minAngleThisRep = 180; // lowest knee angle seen since the last reset
    this.framesInCandidateState = 0; // debounce counter
    this.candidateState = "up";
  }

  /**
   * Call this once per frame with the current knee angle.
   * Returns true if a rep was just completed on this call, otherwise false.
   *
   * IMPORTANT: after reading getMinAngleThisRep() for a completed rep,
   * call resetMinAngleTracking() before the next rep starts (main.js does this).
   */
  update(kneeAngle) {
    // Track the lowest angle reached so far (used for the depth check).
    // This happens every frame, even during the debounce-delay frames,
    // so a genuine dip is never missed just because the state hasn't
    // officially flipped to "down" yet.
    if (kneeAngle < this.minAngleThisRep) {
      this.minAngleThisRep = kneeAngle;
    }

    const wantsDown = this.state === "up" && kneeAngle < CONFIG.DOWN_ANGLE_THRESHOLD;
    const wantsUp = this.state === "down" && kneeAngle > CONFIG.UP_ANGLE_THRESHOLD;

    const desiredState = wantsDown ? "down" : wantsUp ? "up" : this.state;

    // Debounce: only switch state after the desired state holds for
    // DEBOUNCE_FRAMES frames in a row
    if (desiredState !== this.state) {
      if (desiredState === this.candidateState) {
        this.framesInCandidateState += 1;
      } else {
        this.candidateState = desiredState;
        this.framesInCandidateState = 1;
      }

      if (this.framesInCandidateState >= CONFIG.DEBOUNCE_FRAMES) {
        return this._switchState(desiredState);
      }
    } else {
      this.framesInCandidateState = 0;
    }

    return false;
  }

  _switchState(newState) {
    const repCompleted = this.state === "down" && newState === "up";
    this.state = newState;

    if (repCompleted) {
      this.repCount += 1;
    }

    return repCompleted;
  }

  getMinAngleThisRep() {
    return this.minAngleThisRep;
  }

  /**
   * Call this right after reading getMinAngleThisRep() for a completed rep,
   * so the next rep starts tracking depth from scratch.
   */
  resetMinAngleTracking() {
    this.minAngleThisRep = 180;
  }
}
