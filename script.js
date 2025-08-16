// ---------- Theme ----------
const DEFAULT_THEME = "khaki";
const root = document.documentElement;

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("todo:theme", theme);
}

document.querySelector(".theme-switcher").addEventListener("click", (e) => {
  const btn = e.target.closest(".dot");
  if (!btn) return;
  applyTheme(btn.dataset.theme);
});

applyTheme(localStorage.getItem("todo:theme") || DEFAULT_THEME);

// ---------- To-do logic ----------
const input = document.getElementById("todo-input");
const form = document.getElementById("todo-form");
const list = document.getElementById("list-container");
const completedEl = document.getElementById("completed-counter");
const uncompletedEl = document.getElementById("uncompleted-counter");

let tasks = JSON.parse(localStorage.getItem("todo:tasks") || "[]");

function save() {
  localStorage.setItem("todo:tasks", JSON.stringify(tasks));
}

function updateCounters() {
  const completed = tasks.filter(t => t.completed).length;
  completedEl.textContent = completed;
  uncompletedEl.textContent = tasks.length - completed;
}

function render() {
  list.innerHTML = "";
  for (const t of tasks) {
    const li = document.createElement("li");
    li.className = "todo-item" + (t.completed ? " completed" : "");
    li.dataset.id = t.id;

    li.innerHTML = `
      <input type="checkbox" ${t.completed ? "checked" : ""} aria-label="Complete task">
      <div class="todo-text">${escapeHtml(t.text)}</div>
      <button class="todo-del" aria-label="Delete task">✕</button>
    `;
    list.appendChild(li);
  }
  updateCounters();
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[m]));
}

function addTask() {
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now(), text, completed: false });
  input.value = "";
  save(); render();
}

// submit on Enter / button
form.addEventListener("submit", (e) => { e.preventDefault(); addTask(); });

// delegation for toggle/delete
list.addEventListener("click", (e) => {
  const li = e.target.closest(".todo-item");
  if (!li) return;
  const id = Number(li.dataset.id);
  if (e.target.matches('input[type="checkbox"]')) {
    const t = tasks.find(x => x.id === id);
    if (t) t.completed = e.target.checked;
    save(); render();
  } else if (e.target.matches(".todo-del")) {
    tasks = tasks.filter(x => x.id !== id);
    save(); render();
  }
});

render();
