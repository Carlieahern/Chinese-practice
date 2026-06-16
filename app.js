/* ===========================================================
   Chinese Practice — vanilla JS, data persisted in localStorage
   =========================================================== */

const STORE_KEY = "chinese-practice-v1";

/* ---------- seed data so the app is usable immediately ---------- */
const SEED = {
  words: [
    { id: uid(), hanzi: "你好", pinyin: "nǐ hǎo", english: "hello", notes: "common greeting", known: 0, seen: 0 },
    { id: uid(), hanzi: "谢谢", pinyin: "xièxie", english: "thank you", notes: "", known: 0, seen: 0 },
    { id: uid(), hanzi: "学习", pinyin: "xuéxí", english: "to study / learn", notes: "verb", known: 0, seen: 0 },
    { id: uid(), hanzi: "朋友", pinyin: "péngyou", english: "friend", notes: "", known: 0, seen: 0 },
    { id: uid(), hanzi: "中国", pinyin: "Zhōngguó", english: "China", notes: "", known: 0, seen: 0 },
  ],
  sentences: [
    { id: uid(), english: "I would like a cup of tea.", hanzi: "我想要一杯茶。", pinyin: "wǒ xiǎng yào yì bēi chá.", right: 0, wrong: 0 },
    { id: uid(), english: "She is my friend.", hanzi: "她是我的朋友。", pinyin: "tā shì wǒ de péngyou.", right: 0, wrong: 0 },
    { id: uid(), english: "I am learning Chinese.", hanzi: "我在学中文。", pinyin: "wǒ zài xué zhōngwén.", right: 0, wrong: 0 },
  ],
};

/* ---------- state ---------- */
let state = load();

/* ---------- utilities ---------- */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        words: Array.isArray(parsed.words) ? parsed.words : [],
        sentences: Array.isArray(parsed.sentences) ? parsed.sentences : [],
      };
    }
  } catch (e) {
    console.warn("Could not load saved data:", e);
  }
  return structuredClone(SEED);
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Could not save data:", e);
  }
}

function $(sel, root = document) { return root.querySelector(sel); }
function $$(sel, root = document) { return [...root.querySelectorAll(sel)]; }

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeHtml(str = "") {
  return str.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

/* ===========================================================
   Tabs
   =========================================================== */
$$(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".tab-btn").forEach((b) => b.classList.remove("active"));
    $$(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $("#" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "flashcards") startFlashcards();
    if (btn.dataset.tab === "translate") renderTranslate();
  });
});

/* ===========================================================
   Vocabulary
   =========================================================== */
const wordForm = $("#word-form");
const searchInput = $("#search");
let editingId = null;

wordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const word = {
    hanzi: $("#hanzi").value.trim(),
    pinyin: $("#pinyin").value.trim(),
    english: $("#english").value.trim(),
    notes: $("#notes").value.trim(),
  };
  if (!word.hanzi || !word.english) return;

  if (editingId) {
    const w = state.words.find((x) => x.id === editingId);
    if (w) Object.assign(w, word);
    exitEdit();
  } else {
    state.words.unshift({ id: uid(), ...word, known: 0, seen: 0 });
  }
  save();
  wordForm.reset();
  $("#hanzi").focus();
  renderWords();
});

$("#word-cancel").addEventListener("click", exitEdit);

function exitEdit() {
  editingId = null;
  wordForm.reset();
  $("#word-submit").textContent = "Add word";
  $("#word-cancel").hidden = true;
}

function startEdit(id) {
  const w = state.words.find((x) => x.id === id);
  if (!w) return;
  editingId = id;
  $("#hanzi").value = w.hanzi;
  $("#pinyin").value = w.pinyin;
  $("#english").value = w.english;
  $("#notes").value = w.notes;
  $("#word-submit").textContent = "Save changes";
  $("#word-cancel").hidden = false;
  $("#hanzi").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteWord(id) {
  const w = state.words.find((x) => x.id === id);
  if (!w) return;
  if (!confirm(`Delete "${w.hanzi}" (${w.english})?`)) return;
  state.words = state.words.filter((x) => x.id !== id);
  save();
  renderWords();
}

searchInput.addEventListener("input", renderWords);

function renderWords() {
  const list = $("#word-list");
  const q = searchInput.value.trim().toLowerCase();
  const words = state.words.filter((w) =>
    !q ||
    w.hanzi.toLowerCase().includes(q) ||
    w.pinyin.toLowerCase().includes(q) ||
    w.english.toLowerCase().includes(q) ||
    w.notes.toLowerCase().includes(q)
  );

  $("#word-count").textContent =
    `${state.words.length} word${state.words.length === 1 ? "" : "s"}`;
  $("#vocab-empty").hidden = state.words.length !== 0;

  list.innerHTML = words.map((w) => `
    <li class="word-item">
      <div class="word-hanzi">${escapeHtml(w.hanzi)}</div>
      <div class="word-main">
        ${w.pinyin ? `<div class="word-pinyin">${escapeHtml(w.pinyin)}</div>` : ""}
        <div class="word-english">${escapeHtml(w.english)}</div>
        ${w.notes ? `<div class="word-notes">${escapeHtml(w.notes)}</div>` : ""}
      </div>
      <div class="word-actions">
        <button class="icon-btn" data-edit="${w.id}" title="Edit" aria-label="Edit">✎</button>
        <button class="icon-btn" data-del="${w.id}" title="Delete" aria-label="Delete">🗑</button>
      </div>
    </li>`).join("");

  $$("[data-edit]", list).forEach((b) =>
    b.addEventListener("click", () => startEdit(b.dataset.edit)));
  $$("[data-del]", list).forEach((b) =>
    b.addEventListener("click", () => deleteWord(b.dataset.del)));
}

/* ===========================================================
   Flashcards
   =========================================================== */
let flashDeck = [];
let flashIndex = 0;
let flashFlipped = false;
let flashSession = { right: 0, wrong: 0 };

$("#flash-shuffle").addEventListener("click", startFlashcards);
$("#flash-front").addEventListener("change", () => renderFlashcard());
$("#flashcard").addEventListener("click", flipCard);
$("#flash-known").addEventListener("click", () => gradeCard(true));
$("#flash-again").addEventListener("click", () => gradeCard(false));

function startFlashcards() {
  if (state.words.length === 0) {
    $("#flash-area").hidden = true;
    $("#flash-empty").hidden = false;
    return;
  }
  $("#flash-area").hidden = false;
  $("#flash-empty").hidden = true;
  flashDeck = shuffle(state.words);
  flashIndex = 0;
  flashFlipped = false;
  flashSession = { right: 0, wrong: 0 };
  renderFlashcard();
}

function flipCard() {
  flashFlipped = !flashFlipped;
  renderFlashcard();
}

function renderFlashcard() {
  if (flashDeck.length === 0) return;
  const card = flashDeck[flashIndex];
  const front = $("#flash-front").value;
  $("#flash-progress").textContent = `${flashIndex + 1} / ${flashDeck.length}`;

  const content = $("#flash-content");
  if (!flashFlipped) {
    content.innerHTML = renderFace(card, front, true);
  } else {
    content.innerHTML = renderFace(card, front, false);
  }
  $("#flash-stats").textContent =
    `This round — knew: ${flashSession.right}, practicing: ${flashSession.wrong}`;
}

// front=true shows only the prompt field; front=false reveals everything
function renderFace(card, front, isFront) {
  if (isFront) {
    if (front === "hanzi") return `${escapeHtml(card.hanzi)}`;
    if (front === "pinyin") return `<span class="sub">${escapeHtml(card.pinyin || "—")}</span>`;
    return `<span class="eng">${escapeHtml(card.english)}</span>`;
  }
  // back: show all fields
  return `
    ${escapeHtml(card.hanzi)}
    ${card.pinyin ? `<span class="sub">${escapeHtml(card.pinyin)}</span>` : ""}
    <span class="eng">${escapeHtml(card.english)}</span>
    ${card.notes ? `<span class="note">${escapeHtml(card.notes)}</span>` : ""}`;
}

function gradeCard(knew) {
  if (flashDeck.length === 0) return;
  const card = flashDeck[flashIndex];
  const real = state.words.find((w) => w.id === card.id);
  if (real) {
    real.seen = (real.seen || 0) + 1;
    if (knew) real.known = (real.known || 0) + 1;
    save();
  }
  knew ? flashSession.right++ : flashSession.wrong++;

  flashIndex++;
  flashFlipped = false;
  if (flashIndex >= flashDeck.length) {
    $("#flash-content").innerHTML =
      `🎉<span class="eng">Round complete!</span>
       <span class="note">Knew ${flashSession.right} of ${flashDeck.length}. Shuffle to go again.</span>`;
    $("#flash-progress").textContent = `${flashDeck.length} / ${flashDeck.length}`;
    $("#flash-stats").textContent = "";
    return;
  }
  renderFlashcard();
}

/* ===========================================================
   Translate
   =========================================================== */
let transDeck = [];
let transIndex = 0;

$("#sentence-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const s = {
    english: $("#s-english").value.trim(),
    hanzi: $("#s-hanzi").value.trim(),
    pinyin: $("#s-pinyin").value.trim(),
  };
  if (!s.english || !s.hanzi) return;
  state.sentences.push({ id: uid(), ...s, right: 0, wrong: 0 });
  save();
  e.target.reset();
  // collapse the <details> after adding
  e.target.closest("details").open = false;
  renderTranslate(true);
});

$("#t-reveal").addEventListener("click", revealAnswer);
$("#t-next").addEventListener("click", nextSentence);
$("#t-right").addEventListener("click", () => gradeSentence(true));
$("#t-wrong").addEventListener("click", () => gradeSentence(false));

function renderTranslate(rebuild = false) {
  if (state.sentences.length === 0) {
    $("#translate-area").hidden = true;
    $("#translate-empty").hidden = false;
    return;
  }
  $("#translate-area").hidden = false;
  $("#translate-empty").hidden = true;

  if (rebuild || transDeck.length === 0) {
    transDeck = shuffle(state.sentences);
    transIndex = 0;
  }
  showSentence();
}

function showSentence() {
  if (transIndex >= transDeck.length) transIndex = 0;
  const s = transDeck[transIndex];
  $("#t-english").textContent = s.english;
  $("#t-answer").value = "";
  $("#t-result").hidden = true;
  $("#t-progress").textContent = `${transIndex + 1} / ${transDeck.length}`;
  $("#t-answer").focus();
}

function revealAnswer() {
  const s = transDeck[transIndex];
  if (!s) return;
  $("#t-expected").textContent = s.hanzi;
  const wrap = $("#t-pinyin-wrap");
  if (s.pinyin) {
    wrap.hidden = false;
    $("#t-expected-pinyin").textContent = s.pinyin;
  } else {
    wrap.hidden = true;
  }
  $("#t-result").hidden = false;
}

function gradeSentence(correct) {
  const card = transDeck[transIndex];
  const real = state.sentences.find((x) => x.id === card.id);
  if (real) {
    correct ? (real.right = (real.right || 0) + 1) : (real.wrong = (real.wrong || 0) + 1);
    save();
  }
  nextSentence();
}

function nextSentence() {
  transIndex++;
  if (transIndex >= transDeck.length) {
    transDeck = shuffle(state.sentences);
    transIndex = 0;
  }
  showSentence();
}

/* ===========================================================
   Export / Import
   =========================================================== */
$("#export-data").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `chinese-practice-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

$("#import-data").addEventListener("click", () => $("#import-file").click());
$("#import-file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.words) || !Array.isArray(data.sentences)) {
        throw new Error("File is missing words or sentences.");
      }
      if (!confirm("Replace your current data with the imported file?")) return;
      state = data;
      save();
      renderWords();
      alert("Data imported.");
    } catch (err) {
      alert("Could not import: " + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

/* ---------- init ---------- */
renderWords();
