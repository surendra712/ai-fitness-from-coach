# AI Fitness Form Coach & Rep Counter

A webcam-based app that watches you do squats, counts your reps automatically,
and warns you live if your form breaks down (not deep enough, or knees caving in).

- **Frontend:** plain HTML, CSS, and JavaScript (no build tools, no frameworks)
- **Pose detection:** MediaPipe Pose Landmarker, running entirely in the browser
- **Backend:** Python (Flask) — serves the pages and saves session history
- **Storage:** SQLite (one simple table)

---

## 1. How It Works (read this before the code)

```
Webcam (browser)
      │
      ▼
MediaPipe Pose Landmarker (runs in-browser, gives body joint coordinates)
      │
      ▼
angle-utils.js  → calculates the knee angle (hip–knee–ankle)
      │
      ▼
rep-counter.js  → a simple "up / down" state machine:
                   angle drops below 110°  → state becomes "down"
                   angle rises above 160°  → state becomes "up" → REP COUNTED
      │
      ▼
form-rules.js   → checks the completed rep:
                   - never went below 90°?        → "insufficient depth"
                   - knee drifted sideways too far? → "knee valgus"
      │
      ▼
ui-controller.js → updates the numbers/colors on the page
      │
      ▼
api-client.js → POSTs the session summary to Flask when you click "End Session"
      │
      ▼
Flask (app.py → session_routes.py → database.py) → saves it into fitness.db
```

Everything about pose detection and rep counting happens **in your browser** —
the Python backend never touches your camera. Its only job is serving the
pages and saving/loading session history from the database.

---

## 2. Project Structure

```
fitness-form-coach/
├── app.py                    # Flask entrypoint - the ONLY file you run
├── config.py                 # backend settings (DB path, host, port)
├── database.py                # SQLite connection + save/read functions
├── session_routes.py         # /api/sessions endpoints (save + list)
├── schema.sql                 # the "sessions" table definition
├── requirements.txt
│
├── templates/
│   ├── index.html             # main live-tracker page
│   └── history.html           # past-sessions table page
│
└── static/
    ├── css/
    │   └── style.css
    └── js/
        ├── config.js           # ALL tunable numbers (angles, thresholds)
        ├── angle-utils.js      # calculateAngle(a, b, c) - pure math, no dependencies
        ├── rep-counter.js      # the up/down state machine + rep counting
        ├── form-rules.js       # depth check + knee-valgus check
        ├── session-tracker.js  # tracks reps/errors/time for one session
        ├── ui-controller.js    # all DOM updates live here
        ├── pose-camera.js      # webcam + MediaPipe setup and per-frame loop
        ├── api-client.js       # talks to the Flask backend
        ├── main.js             # wires everything together (live tracker page)
        └── history-page.js     # wires the history page together
```

Every JavaScript file does one job. `angle-utils.js`, `rep-counter.js`, and
`form-rules.js` contain **only plain functions/classes with no camera or DOM
code**, so you can read and understand each one on its own.

---

## 3. Setup & Run

```bash
# 1. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # on Windows: venv\Scripts\activate

# 2. Install the one dependency
pip install -r requirements.txt

# 3. Run the app
python app.py
```

Then open **http://127.0.0.1:5000** in your browser (Chrome or Edge recommended)
and allow webcam access when prompted.

> The app needs an internet connection the first time you run it, because the
> pose-detection model and library load from a CDN in the browser. After that,
> your camera video never leaves your machine — only the final session summary
> (numbers, no video/images) is sent to the local Flask server to be saved.

---

## 4. Tunable Settings

All the numbers that control rep counting and form checks live in **one file**:
`static/js/config.js`

| Setting | Meaning | Default |
|---|---|---|
| `DOWN_ANGLE_THRESHOLD` | Knee angle below which you're counted as "down" | 110° |
| `UP_ANGLE_THRESHOLD` | Knee angle above which you're counted as "up" (completes the rep) | 160° |
| `MIN_DEPTH_ANGLE` | If your lowest angle in the rep never went below this, it's flagged "not deep enough" | 90° |
| `DEBOUNCE_FRAMES` | Frames a threshold must hold before we trust it (avoids jitter) | 2 |
| `KNEE_VALGUS_THRESHOLD` | How far the knee can drift sideways (as a fraction of hip width) before it's flagged | 0.15 |

If the rep counter feels too strict/loose or the form warnings trigger too
often/rarely for your camera setup, adjust these numbers and refresh the page.

---

## 5. Manual Testing Checklist

Since the core logic runs live against a real camera, these steps are meant
to be run by hand rather than as an automated test suite:

- [ ] Open the app, allow the camera, confirm the skeleton overlay tracks your
      movement.
- [ ] Do 5 real squats with good form (thighs roughly parallel to the floor) →
      rep count reads 5, form status stays "Good form."
- [ ] Do 2 shallow squats (barely bend your knees) → "Squat deeper next time"
      warning appears.
- [ ] Do 2 squats letting your knees visibly cave inward → "Keep knees aligned
      over toes" warning appears.
- [ ] Click **End Session** → the summary shows the correct rep total and
      error breakdown.
- [ ] Click **Start New Session** → counters reset to zero.
- [ ] Go to **View Past Sessions** → your finished session appears in the table.

The pure logic (`angle-utils.js`, `rep-counter.js`, `form-rules.js`) was also
verified directly with Node.js during development against known test cases
(90° and 180° angle checks, a full-depth squat sequence, a shallow squat
sequence, and knee-valgus coordinate examples) before being wired into the
live app.

---

## 6. Deployment Note

This app needs live webcam access and continuous in-browser inference, so it's
built to be **run locally** (`python app.py`), not deployed to a serverless
platform like Vercel. A stranger can still clone this repo and run it in three
commands (see Setup above).

---

## 7. Limitations & Future Work

Not included in this version, and intentionally left for later:

- Only squats are supported (bicep curls could reuse the same state-machine
  pattern with an elbow angle instead of a knee angle).
- Only one person is tracked per frame.
- No user accounts — history is shared across whoever uses this browser/machine.
- No audio cues, only visual feedback.
- No analysis of pre-recorded videos, only a live camera feed.
