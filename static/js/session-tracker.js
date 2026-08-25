// session-tracker.js
// Keeps track of everything that happened during ONE workout session.

class SessionTracker {
  constructor() {
    this.reset();
  }

  reset() {
    this.totalReps = 0;
    this.depthErrorCount = 0;
    this.valgusErrorCount = 0;
    this.startTime = null;
  }

  start() {
    this.reset();
    this.startTime = Date.now();
  }

  recordRep(hadDepthError, hadValgusError) {
    this.totalReps += 1;
    if (hadDepthError) this.depthErrorCount += 1;
    if (hadValgusError) this.valgusErrorCount += 1;
  }

  getDurationSeconds() {
    if (!this.startTime) return 0;
    return Math.round((Date.now() - this.startTime) / 1000);
  }

  getSummary() {
    return {
      exercise: "squats",
      total_reps: this.totalReps,
      depth_errors: this.depthErrorCount,
      valgus_errors: this.valgusErrorCount,
      duration_seconds: this.getDurationSeconds(),
      created_at: new Date().toISOString(),
    };
  }
}
