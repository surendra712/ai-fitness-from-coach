// ui-controller.js
// Every direct change to the page's HTML elements happens through these
// small functions, so the rest of the code never touches the DOM directly.

const ui = {
  repCountEl: null,
  formStatusEl: null,
  depthErrorEl: null,
  valgusErrorEl: null,
  summaryPanelEl: null,
  startBtn: null,
  endBtn: null,

  init() {
    this.repCountEl = document.getElementById("repCount");
    this.formStatusEl = document.getElementById("formStatus");
    this.depthErrorEl = document.getElementById("depthErrorCount");
    this.valgusErrorEl = document.getElementById("valgusErrorCount");
    this.summaryPanelEl = document.getElementById("summaryPanel");
    this.startBtn = document.getElementById("startBtn");
    this.endBtn = document.getElementById("endBtn");
  },

  updateRepCount(count) {
    this.repCountEl.textContent = count;
  },

  showGoodForm() {
    this.formStatusEl.textContent = "Good form";
    this.formStatusEl.classList.remove("bad");
    this.formStatusEl.classList.add("good");
  },

  showFormWarning(message) {
    this.formStatusEl.textContent = message;
    this.formStatusEl.classList.remove("good");
    this.formStatusEl.classList.add("bad");
  },

  updateErrorTally(depthErrors, valgusErrors) {
    this.depthErrorEl.textContent = depthErrors;
    this.valgusErrorEl.textContent = valgusErrors;
  },

  setSessionActive(isActive) {
    this.startBtn.disabled = isActive;
    this.endBtn.disabled = !isActive;
  },

  showSummary(summary) {
    document.getElementById("summaryReps").textContent = summary.total_reps;
    document.getElementById("summaryDepthErrors").textContent = summary.depth_errors;
    document.getElementById("summaryValgusErrors").textContent = summary.valgus_errors;
    document.getElementById("summaryDuration").textContent = summary.duration_seconds;
    this.summaryPanelEl.classList.remove("hidden");
  },

  hideSummary() {
    this.summaryPanelEl.classList.add("hidden");
  },

  resetLiveDisplay() {
    this.updateRepCount(0);
    this.updateErrorTally(0, 0);
    this.showGoodForm();
  },

  showError(message) {
    const banner = document.getElementById("errorBanner");
    banner.textContent = message;
    banner.classList.remove("hidden");
  },
};
