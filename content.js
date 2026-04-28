let recentCaptions = [];
let isEnabled = true;

// --- TOGGLE BUTTON ---
function createToggle() {
  const btn = document.createElement("button");
  btn.innerText = "Mind Reset: ON";
  btn.id = "mind-toggle";

  btn.onclick = () => {
    isEnabled = !isEnabled;
    btn.innerText = isEnabled ? "Mind Reset: ON" : "Mind Reset: OFF";
  };

  document.body.appendChild(btn);
}

createToggle();


// --- CAPTURE CONTENT ---
function captureContent() {
  if (!isEnabled) return;

  const spans = document.querySelectorAll("span");

  spans.forEach(el => {
    const text = el.innerText;

    if (text && text.length > 30) {
      recentCaptions.push(text);
    }
  });

  recentCaptions = recentCaptions.slice(-20);
}

setInterval(captureContent, 3000);


// --- TRIGGER ---
setTimeout(() => {
  if (isEnabled) startBlurPhase();
}, 10 * 1000); // change back later


// --- BLUR PHASE ---
function startBlurPhase() {
  document.body.style.filter = "blur(6px)";

  setTimeout(() => {
    document.body.style.filter = "none";
    startRecallPhase();
  }, 3000);
}


// --- OVERLAY ---
function createOverlay() {
  const overlay = document.createElement("div");
  overlay.id = "mind-reset-overlay";

  overlay.innerHTML = `
    <div id="content-box">
      <p id="main-text"></p>
      <p id="sub-text"></p>
      <h1 id="timer"></h1>
    </div>
  `;

  document.body.appendChild(overlay);
}


// --- SMART PROMPTS ---
function generatePrompts() {
  if (recentCaptions.length === 0) {
    return [
      "What did you just consume?",
      "Name one thing that struck you",
      "Was any of it useful?"
    ];
  }

  return recentCaptions.slice(-5).map(text =>
    "You saw: " + text.slice(0, 60) + "..."
  ).concat([
    "What actually stuck?",
    "Would you remember this tomorrow?"
  ]);
}


// --- RECALL PHASE ---
function startRecallPhase() {
  createOverlay();

  const main = document.getElementById("main-text");
  const sub = document.getElementById("sub-text");
  const timer = document.getElementById("timer");

  main.innerText = "Pause.";

  let prompts = generatePrompts();
  let i = 0;

  function showNextPrompt() {
    if (i < prompts.length) {
      sub.innerText = prompts[i];
      i++;
      setTimeout(showNextPrompt, 10000); // MIN 10s per prompt
    }
  }

  showNextPrompt();

  startTimer(60, timer, startMeditation);
}


// --- MEDITATION PHASE ---
function startMeditation() {
  const main = document.getElementById("main-text");
  const sub = document.getElementById("sub-text");
  const timer = document.getElementById("timer");

  main.innerText = "";

  const sequence = [
    ["Breathe in slowly.", 7],
  ["Exhale deeply, Let it go.", 8],
  ["Inhale again, Full breath.", 8],
  ["Anddd Exhale again; Empty out.", 8],
  ["Listen to the sounds around you.\n\nName them:\n1.\n2.\n3.\n4.\n5.", 15],
  ["Notice your legs.\n\nAre they tense or relaxed?\nLet them soften.", 15],
  ["Bring attention to your core.\n\nIs it tight?\nLet it loosen.", 15],
  ["Drop your shoulders.\n\nYou’re holding more tension than you think.", 15],
  ["Sit still.\n\nNo input. No scrolling.\nJust exist for a moment.", 15]
];

runSequence(sequence, sub, () => {});

startTimer(90, timer, () => {
  updateStreak();
  document.getElementById("mind-reset-overlay").remove();
});
  };


// --- SEQUENCE RUNNER ---
function runSequence(sequence, element, callback) {
  let i = 0;

  function next() {
    if (i >= sequence.length) {
      callback();
      return;
    }

    element.innerText = sequence[i][0];

    setTimeout(() => {
      i++;
      next();
    }, sequence[i][1] * 1000);
  }

  next();
}


// --- TIMER ---
function startTimer(seconds, display, callback) {
  let time = seconds;

  const interval = setInterval(() => {
    let min = Math.floor(time / 60);
    let sec = time % 60;

    display.innerText =
      String(min).padStart(2, "0") +
      ":" +
      String(sec).padStart(2, "0");

    time--;

    if (time < 0) {
      clearInterval(interval);
      callback();
    }
  }, 1000);
}


// --- STREAK SYSTEM ---
function updateStreak() {
  let streak = localStorage.getItem("mind_streak") || 0;
  streak = parseInt(streak) + 1;

  localStorage.setItem("mind_streak", streak);

  console.log("🔥 Streak:", streak);
}