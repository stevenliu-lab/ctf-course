// CTF 課程進度同步：未登入存 localStorage，Google 登入後同步到 Firestore。
// Firestore 文件：users/{uid} = { completed: { "<lesson-id>": true }, updatedAt }
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDJgWr9Fj77HSerKxoBQqBO8odSItnbmII",
  authDomain: "zelythur-15b64.firebaseapp.com",
  projectId: "zelythur-15b64",
  storageBucket: "zelythur-15b64.firebasestorage.app",
  messagingSenderId: "863401166482",
  appId: "1:863401166482:web:293b6ca0fc8e59ef14084b",
};

if (!window.__ctfProgressLoaded) {
  window.__ctfProgressLoaded = true;

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const LS_KEY = "ctf-course-progress";

  const lessonIdFromPath = (path) =>
    path.replace(/^\/ctf-course\//, "/").replace(/^\//, "").replace(/\.html$/, "").replace(/\/$/, "") || "index";

  const currentId = lessonIdFromPath(location.pathname);
  const isLessonPage = /^(lessons\/|intro\/lesson|advanced\/reverse[23]?\/lesson)/.test(currentId);
  const isExpertPage = /^advanced\/reverse3\/lesson/.test(currentId);
  const isAdvancedPage = /^advanced\/reverse2\/lesson/.test(currentId);

  if (isLessonPage) {
    const meta = document.createElement("p");
    meta.className = "lesson-meta";
    if (isExpertPage) {
      meta.textContent = "⏱ 預估閱讀時間：約 15–20 分鐘（專家套先看地圖，實作另外排）";
    } else if (isAdvancedPage) {
      meta.textContent = "⏱ 預估學習時間：約 1.5–2 小時（含作業與 lab）";
    } else {
      const chars = (document.querySelector(".post-content")?.innerText || "").length;
      const mins = Math.min(90, Math.max(15, Math.round(chars / 350 / 5) * 5));
      meta.textContent = `⏱ 預估學習時間：約 ${mins} 分鐘（含作業）`;
    }
    document.querySelector(".lesson-title")?.after(meta);
  }

  let completed = {};
  try { completed = JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { completed = {}; }
  let user = null;

  const saveLocal = () => localStorage.setItem(LS_KEY, JSON.stringify(completed));

  async function saveRemote() {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), { completed, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) { console.warn("進度同步失敗", e); }
  }

  // ---- UI：右上角登入列 ----
  const bar = document.createElement("div");
  bar.style.cssText =
    "margin-left:auto;background:#fff;border:1px solid #DFE2ED;" +
    "border-radius:999px;padding:4px 14px;font-size:14px;white-space:nowrap";
  (document.querySelector(".site-header") || document.body).appendChild(bar);

  function renderBar() {
    const done = Object.values(completed).filter(Boolean).length;
    if (user) {
      bar.innerHTML = `已完成 ${done} 課 · ${user.displayName || user.email} <button id="ctf-logout" style="margin-left:6px">登出</button>`;
      bar.querySelector("#ctf-logout").onclick = () => signOut(auth);
    } else {
      bar.innerHTML = `已完成 ${done} 課（本機） <button id="ctf-login" style="margin-left:6px">Google 登入同步</button>`;
      bar.querySelector("#ctf-login").onclick = async () => {
        try { await signInWithPopup(auth, new GoogleAuthProvider()); }
        catch (e) { alert("登入失敗：" + e.code); }
      };
    }
  }

  // ---- 目錄頁：已完成的課加 ✓ ----
  function markLinks() {
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || !/\.html($|#)/.test(href)) return;
      const id = lessonIdFromPath(new URL(href, location.href).pathname);
      const done = !!completed[id];
      a.style.opacity = done ? "0.55" : "";
      if (done && !a.textContent.startsWith("✓")) a.textContent = "✓ " + a.textContent;
      if (!done && a.textContent.startsWith("✓ ")) a.textContent = a.textContent.slice(2);
    });
  }

  // ---- 課程頁：文末完成勾選 ----
  let checkbox = null;
  if (isLessonPage) {
    const wrap = document.createElement("div");
    wrap.style.cssText =
      "margin:2em 0;padding:1em;border:1px solid #ddd;border-radius:8px;background:#fafafa;font-size:16px";
    wrap.innerHTML = `<label style="cursor:pointer"><input type="checkbox" id="ctf-done" style="transform:scale(1.4);margin-right:8px">這一課我完成了</label>
      <span id="ctf-done-note" style="color:#888;font-size:13px;margin-left:8px"></span>`;
    const content = document.querySelector(".post-content") || document.querySelector("main") || document.body;
    const nav = [...content.querySelectorAll("p")].find((el) => /回課程目錄|回 Reverse 大綱/.test(el.textContent));
    if (nav) content.insertBefore(wrap, nav.previousElementSibling && nav.previousElementSibling.tagName === "HR" ? nav.previousElementSibling : nav);
    else content.appendChild(wrap);
    checkbox = wrap.querySelector("#ctf-done");
    checkbox.checked = !!completed[currentId];
    checkbox.onchange = async () => {
      if (checkbox.checked) completed[currentId] = true; else delete completed[currentId];
      saveLocal(); renderBar(); markLinks();
      wrap.querySelector("#ctf-done-note").textContent = user ? "同步中…" : "已存本機，登入後同步";
      await saveRemote();
      if (user) wrap.querySelector("#ctf-done-note").textContent = "已同步 ✓";
    };
  }


  // ---- 課程內頁：每節包成卡片 ----
  if (isLessonPage) {
    const content = document.querySelector(".post-content");
    if (content && !content.dataset.cardified) {
      content.dataset.cardified = "1";
      let card = null;
      [...content.childNodes].forEach((node) => {
        if (node.nodeType === 1 && node.tagName === "H3") {
          card = document.createElement("section");
          card.className = "lesson-card";
          content.insertBefore(card, node);
          card.appendChild(node);
        } else if (card && !(node.nodeType === 1 && node.tagName === "HR")) {
          card.appendChild(node);
        }
      });
    }
  }

  // ---- 筆記欄（存 Bandit key 等私人筆記）----
  if (isLessonPage) {
    const content = document.querySelector(".post-content");
    const box = document.createElement("div");
    box.className = "quiz-box";
    box.innerHTML = `<h3>我的筆記</h3>
      <textarea id="ctf-note" rows="4" placeholder="存這課的 key、密碼、卡住的地方…（只有你自己看得到）"
        style="width:100%;box-sizing:border-box;border:1px solid #DFE2ED;border-radius:12px;padding:12px;font-size:15px;font-family:inherit;resize:vertical"></textarea>
      <button id="ctf-note-save" style="margin-top:10px;padding:10px 22px;border:none;border-radius:999px;background:#30568B;color:#fff;font-size:15px;cursor:pointer">存檔</button> <span class="quiz-explain" id="ctf-note-status"></span>`;
    const doneBox = document.querySelector("#ctf-done")?.closest("div");
    if (doneBox) doneBox.parentNode.insertBefore(box, doneBox); else content.appendChild(box);
    const ta = box.querySelector("#ctf-note");
    const status = box.querySelector("#ctf-note-status");
    const loadNote = () => {
      try { ta.value = JSON.parse(localStorage.getItem("ctf-course-notes") || "{}")[currentId] || ""; } catch {}
    };
    loadNote(); window.__loadNote = loadNote;
    ta.addEventListener("input", () => { status.textContent = "未存檔"; });
    box.querySelector("#ctf-note-save").onclick = async () => {
      status.textContent = "存檔中…";
      {
        const all = JSON.parse(localStorage.getItem("ctf-course-notes") || "{}");
        if (ta.value.trim()) all[currentId] = ta.value; else delete all[currentId];
        localStorage.setItem("ctf-course-notes", JSON.stringify(all));
        if (user) {
          try {
            await setDoc(doc(db, "users", user.uid), { notes: { [currentId]: ta.value } }, { merge: true });
            status.textContent = "已同步 ✓";
          } catch { status.textContent = "已存本機，同步失敗"; }
        } else status.textContent = "已存本機，登入後同步";
      }
    };
  }

  // ---- Bandit token 框（作業區、一關一框、單行、即時存）----
  if (isLessonPage && !currentId.startsWith("lessons/unit1-")) {
    const content = document.querySelector(".post-content");
    const m = content.textContent.match(/Bandit (\d+) 到 Bandit (\d+)/);
    if (m) {
      const heads = [...content.querySelectorAll("h3")];
      const hw = heads.find((h) => h.textContent.includes("作業"));
      const card = hw?.closest(".lesson-card") || hw?.parentNode || content;
      const loadFns = [];
      for (let n = +m[1]; n <= +m[2]; n++) {
        const lvl = "bandit" + n;
        const wrap = document.createElement("div");
        wrap.style.cssText = "margin-top:14px";
        wrap.innerHTML = `<label style="font-weight:700">${lvl} token（即時儲存）</label>
          <input type="text" autocomplete="off" spellcheck="false" placeholder="貼上 ${lvl} 密碼"
            style="display:block;width:100%;box-sizing:border-box;margin-top:8px;border:1px solid #DFE2ED;border-radius:12px;padding:12px;font-size:15px;font-family:monospace">
          <span class="quiz-explain"></span>`;
        card.appendChild(wrap);
        const inp = wrap.querySelector("input"), st = wrap.querySelector("span");
        const loadTok = () => { try { inp.value = JSON.parse(localStorage.getItem("ctf-course-otw-tokens") || "{}")[lvl] || ""; } catch {} };
        loadTok(); loadFns.push(loadTok);
        let timer = null;
        inp.addEventListener("input", () => {
          inp.value = inp.value.replace(/[\r\n]/g, "");
          st.textContent = "儲存中…"; clearTimeout(timer);
          timer = setTimeout(async () => {
            const all = JSON.parse(localStorage.getItem("ctf-course-otw-tokens") || "{}");
            if (inp.value.trim()) all[lvl] = inp.value.trim(); else delete all[lvl];
            localStorage.setItem("ctf-course-otw-tokens", JSON.stringify(all));
            if (user) { try { await setDoc(doc(db, "users", user.uid), { otwTokens: { [lvl]: inp.value.trim() } }, { merge: true }); st.textContent = "已即時同步 ✓"; } catch { st.textContent = "已存本機，同步失敗"; } }
            else st.textContent = "已即時存本機，登入後同步";
          }, 400);
        });
      }
      window.__loadTok = () => loadFns.forEach((f) => f());
    }
  }

  // ---- 作業清單可勾選（存本機，登入後同步 Firestore homework 欄位）----
  const HW_KEY = "ctf-course-homework";
  let homework = {};
  try { homework = JSON.parse(localStorage.getItem(HW_KEY) || "{}"); } catch { homework = {}; }
  const hwBoxes = [];
  if (isLessonPage) {
    const content = document.querySelector(".post-content");
    const hwHead = [...content.querySelectorAll("h3")].find((h) => h.textContent.includes("作業"));
    const card = hwHead?.closest(".lesson-card") || hwHead?.parentNode;
    if (card) {
      const items = [...card.querySelectorAll("ol > li, ul > li")].filter((li) => !li.closest("details"));
      items.forEach((li, idx) => {
        const box = document.createElement("input");
        box.type = "checkbox";
        box.style.cssText = "transform:scale(1.3);margin-right:8px;cursor:pointer";
        box.checked = !!(homework[currentId] && homework[currentId][idx]);
        if (box.checked) li.style.opacity = "0.55";
        box.onchange = async () => {
          homework[currentId] = homework[currentId] || {};
          if (box.checked) homework[currentId][idx] = true; else delete homework[currentId][idx];
          li.style.opacity = box.checked ? "0.55" : "";
          localStorage.setItem(HW_KEY, JSON.stringify(homework));
          if (user) {
            try { await setDoc(doc(db, "users", user.uid), { homework: { [currentId]: homework[currentId] } }, { merge: true }); }
            catch { console.warn("作業勾選同步失敗，已存本機"); }
          }
        };
        li.prepend(box);
        hwBoxes.push({ box, li, idx });
      });
      if (items.length) {
        const note = document.createElement("p");
        note.className = "quiz-explain";
        note.textContent = "作業每一項做完就勾起來，進度會存本機，登入後同步。";
        hwHead.after(note);
      }
    }
  }
  window.__refreshHomework = () => {
    try { homework = JSON.parse(localStorage.getItem(HW_KEY) || "{}"); } catch {}
    hwBoxes.forEach(({ box, li, idx }) => {
      box.checked = !!(homework[currentId] && homework[currentId][idx]);
      li.style.opacity = box.checked ? "0.55" : "";
    });
  };

  // ---- 課末測驗框 ----
  if (isLessonPage) {
    const quizId = currentId.replaceAll("/", "-");
    const base = location.pathname.replace(/\/(lessons|advanced|intro)\/.*$/, "");
    fetch(`${base}/assets/quiz/${quizId}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((quiz) => {
        if (!quiz || !quiz.length) return;
        const box = document.createElement("div");
        box.className = "quiz-box";
        box.innerHTML = `<h3>課末測驗（${quiz.length} 題）</h3>`;
        const note = document.createElement("p");
        note.className = "quiz-explain"; note.id = "quiz-prev"; note.hidden = true;
        box.appendChild(note);
        window.__showQuizPrev = () => {
          try {
            let prev = JSON.parse(localStorage.getItem("ctf-course-quiz") || "{}")[currentId];
            if (typeof prev === "number") prev = { score: prev, total: quiz.length };
            if (prev && typeof prev === "object") {
              note.hidden = false;
              note.textContent = `上次作答：${prev.score} / ${prev.total}` + (prev.at ? `（${new Date(prev.at).toLocaleString("zh-TW")}）` : "") + "，可以重答更新紀錄。";
            }
          } catch {}
        };
        window.__showQuizPrev();
        let answered = 0, correct = 0; const picks = [];
        quiz.forEach((item, qi) => {
          const q = document.createElement("div");
          q.className = "quiz-q";
          q.innerHTML = `<p><strong>Q${qi + 1}.</strong> ${item.q}</p>`;
          const explain = document.createElement("p");
          explain.className = "quiz-explain";
          item.options.forEach((opt, oi) => {
            const btn = document.createElement("button");
            btn.className = "quiz-opt";
            btn.textContent = opt;
            btn.onclick = () => {
              if (q.dataset.done) return;
              q.dataset.done = "1"; answered++; picks[qi] = oi;
              const ok = oi === item.answer;
              if (ok) correct++;
              btn.classList.add(ok ? "quiz-right" : "quiz-wrong");
              q.querySelectorAll(".quiz-opt")[item.answer].classList.add("quiz-right");
              q.querySelectorAll(".quiz-opt").forEach((b) => (b.disabled = true));
              explain.textContent = (ok ? "答對。" : "答錯。") + (item.explain || "");
              if (answered === quiz.length) {
                const score = document.createElement("p");
                score.className = "quiz-score";
                score.textContent = `得分 ${correct} / ${quiz.length}` + (correct === quiz.length ? "，全對，可以勾完成了。" : "，錯的題目回頭看講義再勾完成。");
                box.appendChild(score);
                const record = { score: correct, total: quiz.length, picks, at: new Date().toISOString() };
                const all = JSON.parse(localStorage.getItem("ctf-course-quiz") || "{}");
                all[currentId] = record;
                localStorage.setItem("ctf-course-quiz", JSON.stringify(all));
                if (user) setDoc(doc(db, "users", user.uid), { quiz: { [currentId]: record } }, { merge: true }).catch(() => {});
              }
            };
            q.appendChild(btn);
          });
          q.appendChild(explain);
          box.appendChild(q);
        });
        const content = document.querySelector(".post-content");
        const hintHead = [...content.querySelectorAll("h3")].find((h) => h.textContent.includes("分級提示"));
        const doneBox = document.querySelector("#ctf-done")?.closest("div");
        if (hintHead) hintHead.parentNode.parentNode.insertBefore(box, hintHead.parentNode);
        else if (doneBox) doneBox.parentNode.insertBefore(box, doneBox);
        else content.appendChild(box);
      })
      .catch(() => {});
  }

  function refresh() {
    renderBar(); markLinks();
    if (checkbox) checkbox.checked = !!completed[currentId];
  }

  onAuthStateChanged(auth, async (u) => {
    user = u;
    if (u) {
      try {
        const snap = await getDoc(doc(db, "users", u.uid));
        const remote = snap.exists() ? (snap.data().completed || {}) : {};
        const remoteQuiz = snap.exists() ? (snap.data().quiz || {}) : {};
        if (Object.keys(remoteQuiz).length) {
          const localQuiz = JSON.parse(localStorage.getItem("ctf-course-quiz") || "{}");
          localStorage.setItem("ctf-course-quiz", JSON.stringify({ ...remoteQuiz, ...localQuiz }));
          window.__showQuizPrev?.();
        const remoteNotes = snap.exists() ? (snap.data().notes || {}) : {};
        if (Object.keys(remoteNotes).length) {
          const localNotes = JSON.parse(localStorage.getItem("ctf-course-notes") || "{}");
          localStorage.setItem("ctf-course-notes", JSON.stringify({ ...remoteNotes, ...localNotes }));
          window.__loadNote?.();
        }
        }
        const remoteTok = snap.exists() ? (snap.data().otwTokens || {}) : {};
        if (Object.keys(remoteTok).length) { const lt = JSON.parse(localStorage.getItem("ctf-course-otw-tokens") || "{}"); localStorage.setItem("ctf-course-otw-tokens", JSON.stringify({ ...remoteTok, ...lt })); window.__loadTok?.(); }
        const remoteHw = snap.exists() ? (snap.data().homework || {}) : {};
        if (Object.keys(remoteHw).length) {
          const localHw = JSON.parse(localStorage.getItem("ctf-course-homework") || "{}");
          const mergedHw = { ...remoteHw };
          Object.keys(localHw).forEach((k) => { mergedHw[k] = { ...(remoteHw[k] || {}), ...localHw[k] }; });
          localStorage.setItem("ctf-course-homework", JSON.stringify(mergedHw));
          window.__refreshHomework?.();
        }
        const remoteOtw = snap.exists() ? (snap.data().otw || "") : "";
        if (remoteOtw && !localStorage.getItem("ctf-course-otw")) localStorage.setItem("ctf-course-otw", remoteOtw);
        window.__ctfSyncOtw = (v) => { if (user) setDoc(doc(db, "users", user.uid), { otw: v }, { merge: true }).catch(() => {}); };
        completed = { ...remote, ...completed }; // 本機與雲端聯集，不遺失
        saveLocal();
        await saveRemote();
      } catch (e) { console.warn("讀取雲端進度失敗", e); }
    }
    refresh();
  });

  refresh();
}
