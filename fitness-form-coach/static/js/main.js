// main.js
// This file wires everything together. It does not contain any
// angle math, state-machine logic, or DOM styling itself - it just
// connects the small pieces built in the other files.

const repCounter = new RepCounter();
const sessionTracker = new SessionTracker();

let sessionActive = false;
let previousState = "up";
let valgusSeenThisRep = false;

function onPoseFrame(points) {
  if (!sessionActive) return;

  const kneeAngle = calculateAngle(points.hip, points.knee, points.ankle);

  // Reset the valgus flag whenever a new "down" phase begins
  if (previousState === "up" && repCounter.state === "down") {
    valgusSeenThisRep = false;
  }

  if (
    repCounter.state === "down" &&
    isKneeValgus(points.knee.x, points.ankle.x, points.hipWidth)
  ) {
    valgusSeenThisRep = true;
  }

  const repCompleted = repCounter.update(kneeAngle);

  if (repCompleted) {
    const hadDepthError = isInsufficientDepth(repCounter.getMinAngleThisRep());
    const hadValgusError = valgusSeenThisRep;
    repCounter.resetMinAngleTracking(); // ready for the next rep

    sessionTracker.recordRep(hadDepthError, hadValgusError);
    ui.updateRepCount(sessionTracker.totalReps);
    ui.updateErrorTally(sessionTracker.depthErrorCount, sessionTracker.valgusErrorCount);

    if (hadDepthError) {
      ui.showFormWarning("Squat deeper next time");
    } else if (hadValgusError) {
      ui.showFormWarning("Keep knees aligned over toes");
    } else {
      ui.showGoodForm();
    }
  }

  previousState = repCounter.state;
}

function startSession() {
  sessionActive = true;
  repCounter.reset ? repCounter.reset() : null;
  Object.assign(repCounter, new RepCounter()); // fresh state machine each session
  sessionTracker.start();
  ui.resetLiveDisplay();
  ui.setSessionActive(true);
  ui.hideSummary();
}

async function endSession() {
  sessionActive = false;
  ui.setSessionActive(false);

  const summary = sessionTracker.getSummary();
  ui.showSummary(summary);
  await saveSessionToServer(summary);
}

function resetToLiveView() {
  ui.hideSummary();
  ui.resetLiveDisplay();
}

async function main() {
  ui.init();

  document.getElementById("startBtn").addEventListener("click", startSession);
  document.getElementById("endBtn").addEventListener("click", endSession);
  document.getElementById("resetBtn").addEventListener("click", resetToLiveView);
  document.getElementById("newSessionBtn").addEventListener("click", () => {
    resetToLiveView();
    startSession();
  });

  await poseCamera.init("webcam", "overlay", onPoseFrame, (errorMessage) => {
    ui.showError(errorMessage);
  });
}

main();
