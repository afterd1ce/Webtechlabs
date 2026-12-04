const API_BASE = "http://localhost:5174";

// Универсальная функция (json-server v1+ отдает {data: []})
async function request(url, options) {
  const res = await fetch(`${API_BASE}${url}`, options);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.data || data;
}

export const getIdeas = () => request("/ideas");
export const getIdea = (id) => request(`/ideas/${id}`);
export const createIdea = (body) => request("/ideas", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});
export const updateIdea = (id, body) => request(`/ideas/${id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});
export const deleteIdea = (id) => request(`/ideas/${id}`, { method: "DELETE" });