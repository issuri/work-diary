"use strict";
/* ---------- 저장소 (IndexedDB, 메모리 캐시) ---------- */
const STORES = ["events", "memos", "todos"];
let db;
const cache = { events: [], memos: [], todos: [] };

function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("work-diary", 1);
    r.onupgradeneeded = () => STORES.forEach(s => r.result.createObjectStore(s, { keyPath: "id" }));
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function loadAll() {
  return Promise.all(STORES.map(s => new Promise(res => {
    const q = db.transaction(s).objectStore(s).getAll();
    q.onsuccess = () => { cache[s] = q.result; res(); };
  })));
}
function put(store, obj) {
  const i = cache[store].findIndex(x => x.id === obj.id);
  if (i >= 0) cache[store][i] = obj; else cache[store].push(obj);
  db.transaction(store, "readwrite").objectStore(store).put(obj);
}
function remove(store, id) {
  cache[store] = cache[store].filter(x => x.id !== id);
  db.transaction(store, "readwrite").objectStore(store).delete(id);
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- 유틸 ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
function mondayOf(d) { const x = new Date(d); const k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); x.setHours(0, 0, 0, 0); return x; }
function sameMonth(ts) { const a = new Date(ts), b = new Date(); return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth(); }
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2000);
}
const I = {
  add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  starO: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  del: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  left: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  right: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
  edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  event: "M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z",
  doc: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  calToday: "M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z",
  clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
  moon: "M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 01-4.4 2.26 5.403 5.403 0 01-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"
};
I.train = "M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-4-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z";
const ic = k => `<svg viewBox="0 0 24 24"><path d="${I[k]}"/></svg>`;

/* ---------- 상태 ---------- */
const state = {
  tab: "cal",
  selected: ymd(new Date()),
  memoFilter: "all", memoQuery: "",
  todoFilter: "all"
};
// 저장된 설정이 없으면 기기의 시스템 설정(다크/라이트)을 따른다
const savedDark = localStorage.getItem("dark");
const settings = { dark: savedDark === null ? matchMedia("(prefers-color-scheme: dark)").matches : savedDark === "1" };
function applyTheme() {
  document.body.classList.toggle("dark", settings.dark);
  document.querySelector('meta[name="theme-color"]').content = settings.dark ? "#141317" : "#F3EDF7";
}

function bar(title, right = "") {
  return `<header class="bar"><img class="logo" src="icons/logo.png" alt=""><h1>${title}</h1>${right}</header>`;
}

/* ---------- 캘린더 ---------- */
// 선택한 날 기준 정렬 값. 밤에 출발해 다음 날 도착하는 기차는 도착한 날에는 도착 시각으로 정렬한다
function sortKey(e) {
  if (e.allDay) return "";
  if (e.train && e.endTime && e.endDate && e.endDate > e.date && state.selected === e.endDate) return e.endTime;
  return e.time || "99";
}
function renderCal() {
  const sel = parse(state.selected);
  const mon = mondayOf(sel);
  const today = ymd(new Date());
  const days = [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d; });
  const evs = cache.events.filter(e => e.date <= state.selected && state.selected <= (e.endDate || e.date))
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const sub = e => {
    const end = e.endDate || e.date;
    const t = e.allDay ? "종일" : (e.time || "시간 미정");
    if (e.train && e.endTime && e.time && !e.allDay) {
      if (end === e.date) return `${e.time} → ${e.endTime}`;
      const md = s => `${+s.slice(5, 7)}/${+s.slice(8)}`;
      return `${md(e.date)} ${e.time} → ${md(end)} ${e.endTime}`;
    }
    if (end === e.date) return t;
    const n = Math.round((parse(state.selected) - parse(e.date)) / 864e5) + 1;
    const total = Math.round((parse(end) - parse(e.date)) / 864e5) + 1;
    const md = s => `${+s.slice(5, 7)}/${+s.slice(8)}`;
    return `${md(e.date)} ~ ${md(end)} · ${n}/${total}일차 · ${t}`;
  };
  $("#screen").innerHTML = `
    ${bar("캘린더")}
    <div class="month"><span>${sel.getFullYear()}년 ${sel.getMonth() + 1}월</span>
      <button data-a="import" aria-label="기차 예매 가져오기" style="color:var(--primary)">${ic("train")}</button>
      <button data-a="prev" aria-label="이전 주">${ic("left")}</button>
      <button data-a="next" aria-label="다음 주">${ic("right")}</button></div>
    <div class="week" id="week">${days.map(d => {
      const k = ymd(d);
      return `<button data-d="${k}" class="${k === state.selected ? "on" : ""} ${k === today ? "today" : ""}">${k === today ? '<i class="dot"></i>' : ""}<span>${DAYS[d.getDay()]} ${d.getDate()}</span></button>`;
    }).join("")}</div>
    <div class="list" id="evlist">${evs.length ? evs.map(e => `
      <button class="item" data-id="${e.id}"><span class="lead">${ic(e.train ? "train" : "event")}</span>
        <span class="txt"><div class="t">${esc(e.title)}</div><div class="s">${esc(sub(e))}</div></span>${e.note ? `<span class="hasnote" aria-label="상세내용 있음">${ic("doc")}</span>` : ""}</button>`).join("")
      : `<div class="empty">이 날 일정이 없어요<div style="font-size:12px;margin-top:8px">위쪽 ${ic("train").replace("<svg", '<svg style="width:14px;height:14px;vertical-align:-2px"')} 버튼으로 기차 예매를 가져올 수 있어요</div></div>`}</div>
    <button class="fab" data-a="addev" aria-label="일정 추가">${ic("add")}</button>`;
  const shift = n => { const d = parse(state.selected); d.setDate(d.getDate() + n); state.selected = ymd(d); render(); };
  $("#screen").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d) { state.selected = b.dataset.d; render(); }
    else if (b.dataset.a === "prev") shift(-7);
    else if (b.dataset.a === "next") shift(7);
    else if (b.dataset.a === "addev") openEvent();
    else if (b.dataset.a === "import") openImport();
    else if (b.dataset.id) viewEvent(b.dataset.id);
  };
  // 좌우 스와이프로 주 이동
  let x0 = null, y0 = 0;
  $("#screen").ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  $("#screen").ontouchend = e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) shift(dx < 0 ? 7 : -7);
  };
}

/* 기차 예매 가져오기: 코레일톡 '일정공유' 문구를 읽는다
   예) 2027년 1월 18일 / 부산(09:20)출발 -> 서울(12:05)도착 */
function parseTrain(text) {
  const dates = [...text.matchAll(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/g)]
    .map(m => ({ i: m.index, d: `${m[1]}-${pad(+m[2])}-${pad(+m[3])}` }));
  const re = /([^\s()]+)\s*\(\s*(\d{1,2}):(\d{2})\s*\)\s*출발\s*(?:->|=>|→|➡️?|>)?\s*([^\s()]+)\s*\(\s*(\d{1,2}):(\d{2})\s*\)\s*도착/g;
  const out = [];
  for (const m of text.matchAll(re)) {
    const before = dates.filter(x => x.i < m.index).pop();
    if (!before) continue;
    const from = m[1].replace(/^(?:->|=>|→|>)+/, ""), to = m[4];
    const dep = `${pad(+m[2])}:${m[3]}`, arr = `${pad(+m[5])}:${m[6]}`;
    let endDate = before.d;
    if (arr < dep) { const d = parse(before.d); d.setDate(d.getDate() + 1); endDate = ymd(d); }
    const title = `${from} → ${to}`;
    out.push({ title, date: before.d, endDate, time: dep, endTime: arr,
      dup: cache.events.some(e => e.date === before.d && e.time === dep && e.title === title) });
  }
  return out;
}

function openImport() {
  sheet(`
    <header class="bar" style="background:var(--surface)"><button class="icon" data-a="close" aria-label="뒤로">${ic("back")}</button><h1>예매 내역 가져오기</h1></header>
    <div class="body">
      <div class="hint">코레일톡 승차권에서 <b>일정공유 → 복사</b>한 내용을 아래에 붙여넣으세요.</div>
      <textarea class="area" id="f-paste" placeholder="여기에 붙여넣기" aria-label="승차권 내용"></textarea>
      <div id="imp-res" class="imp-res"></div>
      <button class="btn" data-a="save" id="imp-save" hidden>${ic("check")}일정으로 저장</button>
    </div>`, root => {
    let found = [];
    const show = () => {
      const text = $("#f-paste").value;
      found = text.trim() ? parseTrain(text) : [];
      const fresh = found.filter(x => !x.dup);
      const md = s => { const [y, m, d] = s.split("-"); return `${y}년 ${+m}월 ${+d}일`; };
      $("#imp-res").innerHTML = !text.trim() ? "" : found.length ? found.map(x => `
        <div class="imp ${x.dup ? "dup" : ""}"><span class="lead">${ic("train")}</span>
          <span class="txt"><div class="t">${esc(x.title)}</div><div class="s">${md(x.date)} · ${x.time} → ${x.endTime}${x.endDate !== x.date ? " (다음 날 도착)" : ""}</div></span>
          ${x.dup ? '<span class="tag">이미 있어요</span>' : ""}</div>`).join("")
        : '<div class="empty" style="padding:16px">승차권 내용을 찾지 못했어요.<br>일정공유 문구를 그대로 붙여넣어 주세요.</div>';
      const b = $("#imp-save");
      b.hidden = !fresh.length;
      b.lastChild.textContent = fresh.length > 1 ? `일정 ${fresh.length}건 저장` : "일정으로 저장";
    };
    $("#f-paste").oninput = show;
    // 붙여넣으면 키보드를 닫아 결과와 저장 버튼이 가려지지 않게 한다
    $("#f-paste").onpaste = () => setTimeout(() => $("#f-paste").blur(), 0);
    root.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "close") closeSheet();
      else if (b.dataset.a === "save") {
        const fresh = found.filter(x => !x.dup); if (!fresh.length) return;
        const raw = $("#f-paste").value.trim().slice(0, 2000);
        fresh.forEach(x => put("events", { id: uid(), title: x.title, date: x.date, endDate: x.endDate, time: x.time,
          endTime: x.endTime, allDay: false, train: true, note: raw }));
        state.selected = fresh[0].date; closeSheet();
        toast(fresh.length > 1 ? `${fresh.length}건 저장했어요` : "저장했어요");
      }
    };
  });
}

/* 일정 상세 보기 */
function viewEvent(id) {
  const ev = cache.events.find(e => e.id === id); if (!ev) return;
  const end = ev.endDate || ev.date;
  const fmt = s => { const d = parse(s); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${DAYS[d.getDay()]})`; };
  const days = Math.round((parse(end) - parse(ev.date)) / 864e5) + 1;
  const period = end === ev.date ? fmt(ev.date) : `${fmt(ev.date)} ~ ${fmt(end)} · ${days}일간`;
  const time = ev.allDay ? "종일" : (ev.time ? (ev.train && ev.endTime ? `${ev.time} → ${ev.endTime}` : ev.time) : "시간 미정");
  sheet(`
    <header class="bar" style="background:var(--surface)"><button class="icon" data-a="close" aria-label="뒤로">${ic("back")}</button><h1>일정</h1>
      <button class="icon" data-a="edit" aria-label="수정" style="color:var(--primary)">${ic("edit")}</button></header>
    <div class="body">
      <div class="dt-title">${esc(ev.title)}</div>
      <div class="dt-row">${ic("calToday")}<span>${esc(period)}</span></div>
      <div class="dt-row">${ic("clock")}<span>${esc(time)}</span></div>
      <div class="dt-note ${ev.note ? "" : "none"}">${ev.note ? esc(ev.note) : "상세내용이 없어요"}</div>
    </div>`, root => {
    root.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "close") closeSheet();
      else if (b.dataset.a === "edit") openEvent(id);
    };
  });
}

function openEvent(id) {
  const ev = cache.events.find(e => e.id === id) || { title: "", date: state.selected, time: "", allDay: false };
  sheet(`
    <header class="bar" style="background:var(--surface)"><button class="icon" data-a="close" aria-label="뒤로">${ic("back")}</button><h1>${id ? "일정 수정" : "일정 추가"}</h1></header>
    <div class="body">
      <div class="field"><label>일정 제목</label><input id="f-title" value="${esc(ev.title)}" maxlength="100"></div>
      <div class="field ic"><label>시작 날짜</label><span class="lead-ic">${ic("calToday")}</span><input id="f-date" type="date" value="${ev.date}"></div>
      <div class="field ic"><label>종료 날짜</label><span class="lead-ic">${ic("calToday")}</span><input id="f-end" type="date" value="${ev.endDate || ev.date}"></div>
      <div class="field ic" id="timebox"><label>시간</label><span class="lead-ic">${ic("clock")}</span><input id="f-time" type="time" value="${ev.time || ""}"></div>
      <div class="sw"><span style="font-size:16px">종일</span><button class="switch ${ev.allDay ? "on" : ""}" id="f-all" role="switch" aria-checked="${ev.allDay}"></button></div>
      <textarea class="area" id="f-note" placeholder="상세내용" aria-label="상세내용">${esc(ev.note || "")}</textarea>
      <button class="btn" data-a="save">${ic("check")}저장</button>
      ${id ? `<button class="btn text" data-a="del">${ic("del")}삭제</button>` : ""}
    </div>`, root => {
    let all = ev.allDay;
    const sync = () => $("#timebox").style.display = all ? "none" : "";
    sync();
    // 시작 날짜를 바꾸면 종료 날짜가 시작보다 앞서지 않게 맞춘다
    $("#f-date").onchange = () => { if (!$("#f-end").value || $("#f-end").value < $("#f-date").value) $("#f-end").value = $("#f-date").value; };
    root.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.id === "f-all") { all = !all; b.classList.toggle("on", all); b.setAttribute("aria-checked", all); sync(); }
      else if (b.dataset.a === "close") closeSheet();
      else if (b.dataset.a === "del") { if (confirm("이 일정을 삭제할까요?")) { remove("events", id); closeSheet(); toast("삭제했어요"); } }
      else if (b.dataset.a === "save") {
        const title = $("#f-title").value.trim();
        if (!title) { toast("일정 제목을 입력해 주세요"); $("#f-title").focus(); return; }
        const date = $("#f-date").value || state.selected;
        const endDate = $("#f-end").value || date;
        if (endDate < date) { toast("종료 날짜가 시작 날짜보다 빠를 수 없어요"); return; }
        put("events", { ...ev, id: id || uid(), title, date, endDate, time: all ? "" : $("#f-time").value, allDay: all, note: $("#f-note").value.trim() });
        state.selected = date; closeSheet();
      }
    };
  });
}

/* ---------- 메모 ---------- */
function renderMemo() {
  let list = cache.memos.slice().sort((a, b) => b.created - a.created);
  if (state.memoFilter === "month") list = list.filter(m => sameMonth(m.created));
  if (state.memoFilter === "fav") list = list.filter(m => m.fav);
  const q = state.memoQuery.trim().toLowerCase();
  if (q) list = list.filter(m => (m.title + " " + m.body).toLowerCase().includes(q));
  const chip = (k, t, ico) => `<button class="chip ${state.memoFilter === k ? "on" : ""}" data-f="${k}">${state.memoFilter === k ? ic("check") : ico || ""}${t}</button>`;
  $("#screen").innerHTML = `
    ${bar("메모")}
    <div class="chips">${chip("all", "전체")}${chip("month", "이번 달")}${chip("fav", "즐겨찾기", ic("star"))}</div>
    <label class="search">${ic("search")}<input id="q" placeholder="메모 검색" value="${esc(state.memoQuery)}"></label>
    <div class="list" id="memolist">${memoItems(list)}</div>
    <button class="fab" data-a="new" aria-label="새 메모">${ic("edit")}</button>`;
  $("#screen").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.f) { state.memoFilter = b.dataset.f; render(); }
    else if (b.dataset.a === "new") openMemo();
    else if (b.dataset.id) openMemo(b.dataset.id);
  };
  $("#q").oninput = e => {
    state.memoQuery = e.target.value;
    const qq = state.memoQuery.trim().toLowerCase();
    let l = cache.memos.slice().sort((a, b) => b.created - a.created);
    if (state.memoFilter === "month") l = l.filter(m => sameMonth(m.created));
    if (state.memoFilter === "fav") l = l.filter(m => m.fav);
    if (qq) l = l.filter(m => (m.title + " " + m.body).toLowerCase().includes(qq));
    $("#memolist").innerHTML = memoItems(l);
  };
}
function memoItems(list) {
  if (!list.length) return '<div class="empty">메모가 없어요</div>';
  return list.map(m => {
    const d = new Date(m.created);
    return `<button class="item" data-id="${m.id}"><span class="lead">${ic("doc")}</span>
      <span class="txt"><div class="t">${esc(m.title)}</div><div class="s">${d.getMonth() + 1}월 ${d.getDate()}일${m.cat ? " · " + esc(m.cat) : ""}</div></span>
      ${m.fav ? `<span class="star">${ic("star")}</span>` : ""}</button>`;
  }).join("");
}

function openMemo(id) {
  const m = cache.memos.find(x => x.id === id) || { title: "", cat: "", body: "", fav: false };
  const draftKey = "memo-draft";
  const draft = !id ? JSON.parse(localStorage.getItem(draftKey) || "null") : null;
  const cur = { ...m, ...(draft || {}) };
  sheet(`
    <header class="bar" style="background:var(--surface)"><button class="icon" data-a="close" aria-label="뒤로">${ic("back")}</button><h1>${id ? "메모" : "새 메모"}</h1>
      <button class="icon" id="favbtn" aria-label="즐겨찾기" style="color:var(--primary)">${ic(cur.fav ? "star" : "starO")}</button></header>
    <div class="body">
      <div class="field"><label>제목</label><input id="m-title" value="${esc(cur.title)}" maxlength="100"></div>
      <div class="chips" style="padding:0" id="cats">${["회의", "업무"].map(c => `<button class="chip ${cur.cat === c ? "on" : ""}" data-c="${c}">${cur.cat === c ? ic("check") : ""}${c}</button>`).join("")}</div>
      <textarea class="area" id="m-body" placeholder="내용을 입력하세요">${esc(cur.body)}</textarea>
      <button class="btn" data-a="save">${ic("check")}저장</button>
      ${id ? `<button class="btn text" data-a="del">${ic("del")}삭제</button>` : ""}
    </div>`, root => {
    let fav = !!cur.fav, cat = cur.cat || "";
    const saveDraft = () => { if (!id) localStorage.setItem(draftKey, JSON.stringify({ title: $("#m-title").value, body: $("#m-body").value, cat, fav })); };
    root.oninput = saveDraft;
    root.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.id === "favbtn") { fav = !fav; b.innerHTML = ic(fav ? "star" : "starO"); saveDraft(); }
      else if (b.dataset.c) {
        cat = cat === b.dataset.c ? "" : b.dataset.c;
        root.querySelectorAll("#cats .chip").forEach(x => { const on = x.dataset.c === cat; x.classList.toggle("on", on); x.innerHTML = (on ? ic("check") : "") + x.dataset.c; });
        saveDraft();
      }
      else if (b.dataset.a === "close") closeSheet();
      else if (b.dataset.a === "del") { if (confirm("이 메모를 삭제할까요?")) { remove("memos", id); closeSheet(); toast("삭제했어요"); } }
      else if (b.dataset.a === "save") {
        const body = $("#m-body").value; let title = $("#m-title").value.trim();
        if (!title && !body.trim()) { toast("제목이나 내용을 입력해 주세요"); return; }
        if (!title) title = body.trim().split("\n")[0].slice(0, 40);
        put("memos", { id: id || uid(), title, body, cat, fav, created: m.created || Date.now() });
        if (!id) localStorage.removeItem(draftKey);
        closeSheet();
      }
    };
  });
}

/* ---------- 할 일 ---------- */
function renderTodo() {
  let list = cache.todos.slice().sort((a, b) => (a.done - b.done) || (b.created - a.created));
  if (state.todoFilter === "month") list = list.filter(t => sameMonth(t.created));
  $("#screen").innerHTML = `
    ${bar("할 일")}
    <div class="chips">
      <button class="chip ${state.todoFilter === "all" ? "on" : ""}" data-f="all">${state.todoFilter === "all" ? ic("check") : ""}전체</button>
      <button class="chip ${state.todoFilter === "month" ? "on" : ""}" data-f="month">${state.todoFilter === "month" ? ic("check") : ""}이번 달</button></div>
    <div id="todolist" style="padding:0 8px 80px">${list.length ? list.map(t => `
      <div class="todo ${t.done ? "done" : ""}"><button class="ck" data-t="${t.id}" aria-label="완료 전환"><span class="box">${ic("check")}</span></button>
      <span class="tx">${esc(t.text)}</span><button class="del" data-x="${t.id}" aria-label="삭제">${ic("del")}</button></div>`).join("")
      : '<div class="empty">할 일이 없어요</div>'}</div>
    <form class="addbar" id="addform"><div class="field icr"><label>새 할 일 추가</label>
      <button class="lead-ic btn-ic" type="submit" aria-label="추가">${ic("add")}</button>
      <input id="newtodo" maxlength="100" autocomplete="off" enterkeyhint="done"></div></form>`;
  $("#screen").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.f) { state.todoFilter = b.dataset.f; render(); }
    else if (b.dataset.t) { const t = cache.todos.find(x => x.id === b.dataset.t); put("todos", { ...t, done: !t.done }); render(); }
    else if (b.dataset.x) { remove("todos", b.dataset.x); render(); }
  };
  $("#addform").onsubmit = e => {
    e.preventDefault();
    const v = $("#newtodo").value.trim(); if (!v) return;
    put("todos", { id: uid(), text: v, done: false, created: Date.now() }); render();
    $("#newtodo").focus();
  };
}

/* ---------- 설정 ---------- */
function renderSettings() {
  $("#screen").innerHTML = `${bar("설정")}
    <div class="list"><div class="item"><span class="lead">${ic("moon")}</span>
      <span class="txt"><div class="t">다크 모드</div><div class="s">화면 테마 전환</div></span>
      <button class="switch ${settings.dark ? "on" : ""}" id="dark" role="switch" aria-checked="${settings.dark}"></button></div></div>`;
  $("#screen").onclick = e => {
    if (!e.target.closest("#dark")) return;
    settings.dark = !settings.dark; localStorage.setItem("dark", settings.dark ? "1" : "0");
    applyTheme(); renderSettings();
  };
}

/* ---------- 공통 ---------- */
function sheet(html, init) {
  const s = $("#sheet"); s.innerHTML = html; s.hidden = false; init(s);
  const f = s.querySelector("input,textarea"); if (f && !f.value) f.focus();
}
function closeSheet() { $("#sheet").hidden = true; $("#sheet").innerHTML = ""; render(); }
function render() {
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.tab === state.tab));
  ({ cal: renderCal, memo: renderMemo, todo: renderTodo, settings: renderSettings })[state.tab]();
}
$("#nav").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  state.tab = b.dataset.tab; render();
};

(async function init() {
  applyTheme();
  try { db = await openDB(); await loadAll(); } catch (e) { toast("저장소를 열 수 없어요"); }
  render();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
