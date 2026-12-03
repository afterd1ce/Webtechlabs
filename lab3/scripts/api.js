// ============================================================
// ЛР03 — сетевой слой: fetchWithRetry, таймаут, отмена, кэш
// Вариант 36 «Лайк за мысль» — главная сущность Idea
// ============================================================

export const API_BASE = "http://localhost:5174";

// ---------- утилита debounce ----------
export const debounce = (fn, ms = 300) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

// ---------- класс для «отменяемой» ошибки ----------
export class AbortError extends Error {
  constructor(message = "Запрос отменён") {
    super(message);
    this.name = "AbortError";
  }
}

// ---------- fetchWithRetry: таймаут + ретраи + внешний сигнал ----------
export async function fetchWithRetry(
  url,
  { retries = 2, backoffMs = 500, timeoutMs = 5000, signal } = {}
) {
  let attempt = 0;

  while (true) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        throw new AbortError();
      }
      signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const res = await fetch(url, { signal: controller.signal });

      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`);
        err.status = res.status;
        const isRetryable = res.status >= 500 || res.status === 408 || res.status === 429;
        err.retryable = isRetryable;
        throw err;
      }

      return await res.json();
    } catch (err) {
      if (signal?.aborted) {
        throw new AbortError();
      }

      const isTimeout = err.name === "AbortError";
      const isNetwork = err instanceof TypeError;
      const isRetryable = isTimeout || isNetwork || err.retryable === true;

      if (!isRetryable || attempt >= retries) {
        throw isTimeout
          ? new Error(`Таймаут ${timeoutMs} мс (попыток: ${attempt + 1})`)
          : err;
      }

      const delay = backoffMs * Math.pow(2, attempt);
      attempt += 1;
      await new Promise((r) => setTimeout(r, delay));
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", onExternalAbort);
    }
  }
}

sessionStorage.removeItem("app_cache_reset");
let cache = new Map();

export function cacheGet(key) {
  const entry = cache.get(key);
  if (!entry) return { hit: false };
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return { hit: false };
  }
  return { hit: true, value: entry.value };
}

export function cacheSet(key, value, ttlMs = 60_000) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function cacheClear() {
  cache.clear();
}

// ---------- высокоуровневый запрос списка идей ----------
export async function fetchIdeas({
  q = "",
  status = "",
  page = 1,
  perPage = 5,
  noCache = false,
  signal,
} = {}) {
  // Запрашиваем ВСЕ идеи одной пачкой (без параметров пагинации на сервере)
  const url = `${API_BASE}/ideas`;
  const key = url;

  let rawData = null;
  let fromCache = false;

  if (!noCache) {
    const cached = cacheGet(key);
    if (cached.hit) {
      rawData = cached.value;
      fromCache = true;
    }
  }

  if (!rawData) {
    const raw = await fetchWithRetry(url, {
      retries: 2,
      backoffMs: 500,
      timeoutMs: 4000,
      signal,
    });
    
    // json-server v1+ может вернуть { data: [...] }, старый — просто [...]
    rawData = Array.isArray(raw) ? raw : (Array.isArray(raw.data) ? raw.data : []);
    cacheSet(key, rawData, 60_000);
  }

  // Фильтрация и пагинация на клиенте
  let filtered = rawData;
  
  if (q) {
    const query = q.toLowerCase();
    filtered = filtered.filter(item => item.title.toLowerCase().includes(query));
  }
  
  if (status) {
    filtered = filtered.filter(item => item.status === status);
  }

  const total = filtered.length;
  const start = (page - 1) * perPage;
  const paginatedData = filtered.slice(start, start + perPage);

  return { 
    data: paginatedData, 
    total, 
    fromCache 
  };
}