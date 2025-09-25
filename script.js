// ===============================
// Data: list your tracks here
// ===============================
// To add Piano 16 later, push another object into the array below:
//   { group: "Piano", title: "Piano 16", file: "Piano 16.m4a", notes: "..." }

const TRACKS = [
  // HUM (1–6)
  { group: "Hum", title: "Hum 1", file: "Hum 1.m4a", notes: "c, d, e, d, c, g, c" },
  { group: "Hum", title: "Hum 2", file: "Hum 2.m4a", notes: "c, d, e, d, c, c (octave higher), c (back to octave below)" },
  { group: "Hum", title: "Hum 3", file: "Hum 3.m4a", notes: "c, d, e, e, c, c" },
  { group: "Hum", title: "Hum 4", file: "Hum 4.m4a", notes: "c, d, e, d, c, b (lower), c" },
  { group: "Hum", title: "Hum 5", file: "Hum 5.m4a", notes: "c, e, g, e, c" },
  { group: "Hum", title: "Hum 6", file: "Hum 6.m4a", notes: "c, d, e, f, e, d, c" },

  // PIANO (1–15)
  { group: "Piano", title: "Piano 1", file: "Piano 1.m4a", notes: "c, d, e, d, c, b (lower), c" },
  { group: "Piano", title: "Piano 2", file: "Piano 2.m4a", notes: "e, d, c, d, e, e, e, d, d, d, e, g, g (Mary Had A Little Lamb)" },
  { group: "Piano", title: "Piano 3", file: "Piano 3.m4a", notes: "c, d, e, f, g, g, a, a, g" },
  { group: "Piano", title: "Piano 4", file: "Piano 4.m4a", notes: "c, d, e, c, c, d, e, c, e, f, g, e, f, g (Frère Jacques)" },
  { group: "Piano", title: "Piano 5", file: "Piano 5.m4a", notes: "c, e, g, e, c" },
  { group: "Piano", title: "Piano 6", file: "Piano 6.m4a", notes: "c, d, c, b, c" },
  { group: "Piano", title: "Piano 7", file: "Piano 7.m4a", notes: "c, d, e, e, c, f, d, e" },
  { group: "Piano", title: "Piano 8", file: "Piano 8.m4a", notes: "c, d, e, g, e, d, c" },
  { group: "Piano", title: "Piano 9", file: "Piano 9.m4a", notes: "c, g, c, g, c" },
  { group: "Piano", title: "Piano 10", file: "Piano 10.m4a", notes: "c, e, e, e, e, c" },
  { group: "Piano", title: "Piano 11", file: "Piano 11.m4a", notes: "c, c, g, g, a, g, f, g (Superman Theme)" },
  { group: "Piano", title: "Piano 12", file: "Piano 12.m4a", notes: "c, c, c, b (higher), g, c, c, c, b (higher), g (also part of the Superman theme)" },
  { group: "Piano", title: "Piano 13", file: "Piano 13.m4a", notes: "c, d, e, f, g, a, b, c (one octave in the key of C Major)" },
  { group: "Piano", title: "Piano 14", file: "Piano 14.m4a", notes: "c, d, e, f, g, f, e, d, c" },
  { group: "Piano", title: "Piano 15", file: "Piano 15.m4a", notes: "c, g (lower), c, g (lower), c, g (lower), c, e, g" },
  { group: "Piano", title: "Piano 16", file: "Piano 16.m4a", notes: "c, d, e, g, e, d, c (Lord Of The Rings)" },
];

// Global playback state to pause other clips when a new one plays
let currentAudio = null;
let currentUpdateTimer = null;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function fmtTime(sec) {
  if (!Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function buildAnswerDOM(answerStr) {
  const wrap = document.createElement("div");
  const notes = answerStr.split(",").map(s => s.trim()).filter(Boolean);
  for (const token of notes) {
    const span = document.createElement("span");
    span.className = "note";
    span.textContent = token;

    // light heuristics for emphasis
    if (/\(octave higher\)|\(back to octave below\)/i.test(token)) {
      span.classList.add("emph");
    }
    if (/\(lower\)|\(higher\)/i.test(token)) {
      span.classList.add("small");
    }
    if (/c\b/i.test(token)) {
      // C often used as center reference—light ok highlight
      span.classList.add("ok");
    }
    wrap.appendChild(span);
  }
  return wrap;
}

function createCard(track) {
  const tpl = $("#trackCardTemplate");
  const node = tpl.content.cloneNode(true);

  const article = node.querySelector("article.card");
  const badge = node.querySelector(".badge");
  const title = node.querySelector(".title");
  const btnPlay = node.querySelector(".btn.play");
  const btnPause = node.querySelector(".btn.pause");
  const btnStop = node.querySelector(".btn.stop");
  const timeCur = node.querySelector(".current");
  const timeDur = node.querySelector(".duration");
  const barFill = node.querySelector(".bar-fill");
  const revealBtn = node.querySelector(".reveal-toggle");
  const answerBox = node.querySelector(".answer");

  article.dataset.group = track.group;

  // Badge tint per group
  badge.style.background = track.group === "Hum" ? "#5cc8ff" : "#7aff7a";
  title.textContent = `${track.title} — ${track.group}`;

  // Build audio
  const audio = new Audio(`audio/${encodeURIComponent(track.file)}`);
  audio.preload = "metadata";

  audio.addEventListener("loadedmetadata", () => {
    timeDur.textContent = fmtTime(audio.duration);
  });

  // Update progress
  function startTicker() {
    stopTicker();
    currentUpdateTimer = setInterval(() => {
      timeCur.textContent = fmtTime(audio.currentTime);
      const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      barFill.style.width = `${pct}%`;
    }, 100);
  }
  function stopTicker() {
    if (currentUpdateTimer) {
      clearInterval(currentUpdateTimer);
      currentUpdateTimer = null;
    }
  }

  // Control helpers
  function play() {
    const autostop = $("#autostop").checked;
    if (autostop && currentAudio && currentAudio !== audio) {
      currentAudio.pause();
      currentAudio.dispatchEvent(new Event("forced-pause"));
    }
    audio.play();
    currentAudio = audio;
    btnPlay.hidden = true;
    btnPause.hidden = false;
    startTicker();
  }
  function pause() {
    audio.pause();
    btnPlay.hidden = false;
    btnPause.hidden = true;
    stopTicker();
  }
  function stop() {
    audio.pause();
    audio.currentTime = 0;
    btnPlay.hidden = false;
    btnPause.hidden = true;
    stopTicker();
    timeCur.textContent = "0:00";
    barFill.style.width = "0%";
  }

  // UI bindings
  btnPlay.addEventListener("click", play);
  btnPause.addEventListener("click", pause);
  btnStop.addEventListener("click", stop);

  audio.addEventListener("ended", () => {
    stop();
  });

  audio.addEventListener("forced-pause", () => {
    btnPlay.hidden = false;
    btnPause.hidden = true;
    stopTicker();
  });

  // Reveal toggle
  revealBtn.addEventListener("click", () => {
    const nowOpen = answerBox.hidden;
    answerBox.hidden = !nowOpen;
    revealBtn.setAttribute("aria-expanded", String(nowOpen));
    revealBtn.textContent = nowOpen ? "Hide answer" : "Reveal answer";
  });

  // Insert answer content
  answerBox.appendChild(buildAnswerDOM(track.notes));

  return node;
}

function render(filter = "all") {
  const list = $("#trackList");
  list.innerHTML = "";
  TRACKS
    .filter(tr => filter === "all" ? true : tr.group === filter)
    .forEach(tr => list.appendChild(createCard(tr)));
}

function setupFilters() {
  $$(".chip").forEach(btn => {
    btn.addEventListener("click", () => {
      $$(".chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      render(btn.dataset.filter);
    });
  });
}

// Boot
setupFilters();
render("all");
