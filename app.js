"use strict";

const KEY = "darya-applications";
const STATUSES = {
  preparing: "در حال آماده‌سازی",
  submitted: "ارسال‌شده",
  interview: "مصاحبه",
  accepted: "پذیرفته‌شده",
  rejected: "ردشده",
};
const DOCS = {
  cv: "رزومه",
  sop: "انگیزه‌نامه",
  transcript: "ریزنمرات",
  recommendation: "توصیه‌نامه",
  language: "مدرک زبان",
  passport: "گذرنامه",
};

const $ = (id) => document.getElementById(id);
const fa = (n) => n.toLocaleString("fa-IR");

let items = load();
let filter = "all";
let editingId = null;

function warn(message) {
  $("warning").textContent = message;
  $("warning").hidden = false;
}

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(data)) throw new Error("invalid data");
    return data.filter(
      (a) =>
        a &&
        a.id &&
        a.university &&
        a.deadline &&
        STATUSES[a.status] &&
        Array.isArray(a.docs),
    );
  } catch {
    // Keep a copy of unreadable data before it can be overwritten
    try {
      localStorage.setItem(KEY + "-backup", localStorage.getItem(KEY));
    } catch {}
    queueMicrotask(() => warn("خواندن داده‌های ذخیره‌شده ممکن نشد."));
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    warn(
      "ذخیره‌سازی در این مرورگر ممکن نیست؛ با بستن صفحه تغییرات از بین می‌رود.",
    );
  }
}

// Whole days from today to the deadline (negative = passed)
function daysLeft(deadline) {
  const [y, m, d] = deadline.split("-").map(Number);
  const now = new Date();
  return Math.round(
    (Date.UTC(y, m - 1, d) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      86400000,
  );
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, onClick, className) {
  const b = el("button", text, className);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

function card(app) {
  const days = daysLeft(app.deadline);
  const open = app.status === "preparing";
  const li = el(
    "li",
    undefined,
    "ticket" + (open && days <= 14 ? " urgent" : ""),
  );

  const stub = el("div", undefined, "stub");
  if (days === 0) stub.append(el("strong", "امروز"));
  else
    stub.append(
      el("strong", fa(Math.abs(days))),
      el("span", days > 0 ? "روز مانده" : "روز گذشته"),
    );

  const body = el("div", undefined, "body");
  const date = new Date(app.deadline + "T00:00:00").toLocaleDateString(
    "en-GB",
    { day: "numeric", month: "short", year: "numeric" },
  );
  const status = el("p", `${STATUSES[app.status]}، ددلاین: `);
  const dateNode = el("bdi", date);
  dateNode.dir = "ltr";
  status.append(dateNode);
  const bar = el("progress");
  bar.max = Object.keys(DOCS).length;
  bar.value = app.docs.length;
  bar.setAttribute("aria-label", "پیشرفت مدارک");
  const missing = Object.keys(DOCS)
    .filter((k) => !app.docs.includes(k))
    .map((k) => DOCS[k]);

  const actions = el("div", undefined, "actions");
  actions.append(
    button("ویرایش", () => startEdit(app)),
    button("حذف", () => remove(app), "danger"),
  );

  body.append(el("h3", app.university));
  if (app.program) body.append(el("p", app.program));
  body.append(
    status,
    bar,
    el(
      "p",
      missing.length ? `کم است: ${missing.join("، ")}` : "همه مدارک آماده است",
    ),
    actions,
  );
  li.append(stub, body);
  return li;
}

function render() {
  const filters = [["all", "همه"], ...Object.entries(STATUSES)].map(
    ([key, label]) => {
      const count =
        key === "all"
          ? items.length
          : items.filter((a) => a.status === key).length;
      const b = button(`${label} (${fa(count)})`, () => {
        filter = key;
        render();
        $("filters").querySelector("[aria-pressed=true]").focus();
      });
      b.setAttribute("aria-pressed", String(filter === key));
      return b;
    },
  );
  $("filters").replaceChildren(...filters);

  const shown = items
    .filter((a) => filter === "all" || a.status === filter)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  $("list").replaceChildren(...shown.map(card));

  $("empty").hidden = shown.length > 0;
  $("empty-text").textContent = items.length
    ? "درخواستی با این وضعیت نیست."
    : "هنوز درخواستی ثبت نکرده‌ای. از فرم اضافه کن.";
  $("sample").hidden = items.length > 0;

  const upcoming = items.filter(
    (a) => a.status === "preparing" && daysLeft(a.deadline) >= 0,
  ).length;
  $("summary").textContent =
    `${fa(items.length)} درخواست، ${fa(upcoming)} مورد در انتظار ارسال`;
}

function resetForm() {
  editingId = null;
  $("form").reset();
  $("form-title").textContent = "افزودن درخواست";
  $("save").textContent = "افزودن";
  $("cancel").hidden = true;
}

function startEdit(app) {
  editingId = app.id;
  for (const field of ["university", "program", "deadline", "status"])
    $(field).value = app[field];
  for (const box of $("docs").querySelectorAll("input"))
    box.checked = app.docs.includes(box.value);
  $("form-title").textContent = "ویرایش درخواست";
  $("save").textContent = "ذخیره تغییرات";
  $("cancel").hidden = false;
  $("university").focus();
}

function remove(app) {
  if (!confirm(`درخواست «${app.university}» حذف شود؟`)) return;
  items = items.filter((a) => a.id !== app.id);
  if (editingId === app.id) resetForm();
  save();
  render();
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const university = $("university").value.trim();
  if (!university) {
    $("university").value = "";
    $("form").reportValidity();
    return;
  }
  const app = {
    id:
      editingId ||
      Date.now().toString(36) + Math.random().toString(36).slice(2),
    university,
    program: $("program").value.trim(),
    deadline: $("deadline").value,
    status: $("status").value,
    docs: [...$("docs").querySelectorAll("input:checked")].map(
      (box) => box.value,
    ),
  };
  items = editingId
    ? items.map((a) => (a.id === editingId ? app : a))
    : [...items, app];
  save();
  resetForm();
  filter = "all";
  render();
});

$("cancel").addEventListener("click", resetForm);

$("sample").addEventListener("click", () => {
  const inDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((x) => String(x).padStart(2, "0"))
      .join("-");
  };
  items = [
    {
      id: "s1",
      university: "دانشگاه نمونه آلمان",
      program: "MSc Computer Science",
      deadline: inDays(10),
      status: "preparing",
      docs: ["cv", "transcript", "passport"],
    },
    {
      id: "s2",
      university: "دانشگاه نمونه ایتالیا",
      program: "MSc Computer Engineering",
      deadline: inDays(45),
      status: "submitted",
      docs: Object.keys(DOCS),
    },
    {
      id: "s3",
      university: "دانشگاه نمونه اتریش",
      program: "MSc Software Engineering",
      deadline: inDays(80),
      status: "preparing",
      docs: ["cv"],
    },
  ];
  save();
  render();
});

// Sync between open tabs
window.addEventListener("storage", (event) => {
  if (event.key === KEY) {
    items = load();
    render();
  }
});

for (const [key, label] of Object.entries(STATUSES))
  $("status").add(new Option(label, key));
for (const [key, label] of Object.entries(DOCS)) {
  const wrap = el("label");
  const box = el("input");
  box.type = "checkbox";
  box.value = key;
  wrap.append(box, label);
  $("docs").append(wrap);
}
render();
