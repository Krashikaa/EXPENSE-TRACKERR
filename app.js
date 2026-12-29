const STORAGE_KEY = "cosmodex_expenses_v1";

const formEl = document.getElementById("expense-form");
const titleEl = document.getElementById("title");
const amountEl = document.getElementById("amount");
const categoryEl = document.getElementById("category");
const errorEl = document.getElementById("error-msg");
const filterEl = document.getElementById("filter-category");
const totalEl = document.getElementById("total");
const copyBtnEl = document.getElementById("copy-total-btn");
const listEl = document.getElementById("expense-list");

let expenses = loadExpenses();

function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    errorEl.textContent = "Could not save to browser storage.";
  }
}

function formatMoney(value) {
  return Number(value).toFixed(2);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getFilteredExpenses() {
  const selected = filterEl.value;
  if (selected === "All") return expenses;
  return expenses.filter((item) => item.category === selected);
}

function render() {
  const visible = getFilteredExpenses();
  const total = visible.reduce((sum, item) => sum + Number(item.amount), 0);
  totalEl.textContent = formatMoney(total);

  if (visible.length === 0) {
    listEl.innerHTML = '<li class="empty-state">No expenses to show yet.</li>';
    return;
  }

  listEl.innerHTML = visible
    .map(
      (item) => `
      <li data-id="${escapeHtml(item.id)}">
        <div class="item-info">
          <span class="item-title">${escapeHtml(item.title)}</span>
          <span class="item-category">${escapeHtml(item.category)}</span>
        </div>
        <div class="item-actions">
          <span class="item-amount">${formatMoney(item.amount)}</span>
          <button type="button" class="delete-btn" data-id="${escapeHtml(item.id)}">Delete</button>
        </div>
      </li>
    `
    )
    .join("");
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  errorEl.textContent = "";

  const title = titleEl.value.trim();
  const amount = Number(amountEl.value);
  const category = categoryEl.value;

  if (!title) {
    errorEl.textContent = "Please enter an expense name.";
    titleEl.focus();
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    errorEl.textContent = "Please enter an amount greater than 0.";
    amountEl.focus();
    return;
  }

  const newExpense = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    amount,
    category,
  };

  expenses.unshift(newExpense);
  saveExpenses();
  render();

  titleEl.value = "";
  amountEl.value = "";
  titleEl.focus();
});

filterEl.addEventListener("change", () => {
  errorEl.textContent = "";
  render();
});

listEl.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const id = deleteBtn.dataset.id;
  expenses = expenses.filter((item) => item.id !== id);
  saveExpenses();
  render();
});

copyBtnEl.addEventListener("click", async () => {
  const textToCopy = totalEl.textContent;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(textToCopy);
    } else {
      throw new Error("Clipboard API unavailable");
    }
    copyBtnEl.textContent = "Copied!";
  } catch {
    copyBtnEl.textContent = "Copy failed";
  }

  setTimeout(() => {
    copyBtnEl.textContent = "Copy total";
  }, 1500);
});

render();