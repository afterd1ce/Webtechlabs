// ============================================================
// ЛР03 — UI-слой: состояния, поиск, пагинация, рендер
// ============================================================

import {
  fetchIdeas,
  debounce,
  cacheClear,
  AbortError,
} from "./api.js";

// ---------- DOM ----------
const $search = document.getElementById("search");
const $status = document.getElementById("status");
const $refresh = document.getElementById("refresh");
const $content = document.getElementById("content");
const $loading = document.getElementById("loading-indicator");
const $cache = document.getElementById("cache-indicator");
const $prev = document.getElementById("prev");
const $next = document.getElementById("next");
const $pageInfo = document.getElementById("page-info");
const $toast = document.getElementById("toast");

// ---------- state ----------
const state = {
  q: "",
  status: "",
  page: 1,
  perPage: 5,
  loading: false,
  error: null,
  items: [],
  total: 0,
  hasNextPage: false,
  controller: null,
};

// Считаем страницы на основе реального общего количества
const totalPages = () => Math.max(1, Math.ceil(state.total / state.perPage));

// ---------- helpers ----------
function showToast(msg) {
  $toast.textContent = msg;
  $toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => ($toast.hidden = true), 4000);
}

function setLoading(isLoading) {
  state.loading = isLoading;
  $loading.hidden = !isLoading;
  $refresh.disabled = isLoading;
  $prev.disabled = isLoading || state.page <= 1;
  $next.disabled = isLoading || state.page >= totalPages();
}

function renderSkeleton() {
  $content.innerHTML = Array.from({ length: state.perPage })
    .map(() => `<div class="skeleton"></div>`)
    .join("");
}

function renderEmpty() {
  $content.innerHTML = `
    <div class="state">
      <p>🤷 Ничего не найдено</p>
      <p>Попробуйте изменить поисковый запрос или фильтр статуса.</p>
    </div>`;
}

function renderError(err) {
  $content.innerHTML = `
    <div class="state state-error">
      <p>⚠️ Ошибка загрузки</p>
      <p>${err.message || "Не удалось получить данные"}</p>
      <button class="btn" onclick="location.reload()">Повторить</button>
    </div>`;
}

const STATUS_LABELS = {
  new: "Новая",
  approved: "Одобрена",
  rejected: "Отклонена",
};

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function renderItems(items) {
  $content.innerHTML = items
    .map(
      (it) => `
      <article class="idea-card">
        <div class="idea-body">
          <h2 class="title">${escapeHtml(it.title)}</h2>
          <div class="idea-tags">
            ${(it.tags || []).map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="idea-status">
            Статус: <span class="badge badge-${it.status}">${STATUS_LABELS[it.status] || it.status}</span>
          </div>
        </div>
        <div class="idea-votes">
          <span class="votes-count">${it.votes}</span>
          <span class="votes-label">голосов</span>
        </div>
      </article>`
    )
    .join("");
}

// ---------- главная загрузка ----------
async function load({ noCache = false } = {}) {
  if (state.controller) state.controller.abort();
  state.controller = new AbortController();

  state.error = null;
  setLoading(true);
  $cache.hidden = true;
  renderSkeleton();

  try {
    const { data, total, fromCache } = await fetchIdeas({
      q: state.q,
      status: state.status,
      page: state.page,
      perPage: state.perPage,
      noCache,
      signal: state.controller.signal,
    });

    state.items = data;
    state.total = total;
    state.hasNextPage = state.page < totalPages();
    $cache.hidden = !fromCache;

    if (data.length === 0) {
      renderEmpty();
    } else {
      renderItems(data);
    }
    updatePagination();
  } catch (err) {
    if (err instanceof AbortError || err.name === "AbortError") {
      return;
    }
    state.error = err;
    renderError(err);
    showToast(err.message);
  } finally {
    setLoading(false);
  }
}

function updatePagination() {
  const pages = totalPages();
  $pageInfo.textContent = `Страница ${state.page} из ${pages}`;
  $prev.disabled = state.loading || state.page <= 1;
  $next.disabled = state.loading || state.page >= pages;
}

// ---------- события ----------
$search.addEventListener(
  "input",
  debounce((e) => {
    state.q = e.target.value.trim();
    state.page = 1;
    load();
  }, 300)
);

$status.addEventListener("change", (e) => {
  state.status = e.target.value;
  state.page = 1;
  load();
});

$refresh.addEventListener("click", () => {
  cacheClear();
  load({ noCache: true });
});

$prev.addEventListener("click", () => {
  if (state.page > 1) {
    state.page -= 1;
    load();
  }
});

$next.addEventListener("click", () => {
  if (state.page < totalPages()) {
    state.page += 1;
    load();
  }
});

// ---------- старт ----------
updatePagination();
load();