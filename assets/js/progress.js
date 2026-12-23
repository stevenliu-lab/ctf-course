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
  apiKey: "AIzaSyCGD6QvV-wnoWPD-ycEgELU4kFLPBIR0EI",
  authDomain: "cs-project-ad3s8tme.firebaseapp.com",
  projectId: "cs-project-ad3s8tme",
  storageBucket: "cs-project-ad3s8tme.firebasestorage.app",
  messagingSenderId: "996167716852",
  appId: "1:996167716852:web:d374c34e5af2f095c033a1",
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
  const isLessonPage = /^(lessons\/|advanced\/reverse2?\/lesson)/.test(currentId);

  if (isLessonPage) {
    const chars = (document.querySelector(".post-content")?.innerText || "").length;
    const mins = Math.min(90, Math.max(15, Math.round(chars / 350 / 5) * 5));
    const meta = document.createElement("p");
    meta.className = "lesson-meta";
    meta.textContent = `⏱ 預估學習時間：約 ${mins} 分鐘（含作業）`;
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
        completed = { ...remote, ...completed }; // 本機與雲端聯集，不遺失
        saveLocal();
        await saveRemote();
      } catch (e) { console.warn("讀取雲端進度失敗", e); }
    }
    refresh();
  });

  refresh();
}
