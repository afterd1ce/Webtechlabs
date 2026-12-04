import { getIdea } from "../api.js";

export async function renderDetail({ params }) {
  const app = document.getElementById("app");
  app.innerHTML = '<p>Загрузка...</p>';
  
  try {
    const idea = await getIdea(params.id);
    app.innerHTML = `
      <div style="margin-bottom:16px">
        <a href="#/ideas" class="btn">← Назад</a>
      </div>
      <div class="card" style="display:block;">
        <h2>${idea.title}</h2>
        <p><strong>Статус:</strong> ${idea.status}</p>
        <p><strong>Голосов:</strong> ${idea.votes}</p>
        <p><strong>Теги:</strong> ${(idea.tags || []).join(", ")}</p>
        <div style="margin-top:16px">
          <a href="#/ideas/${idea.id}/edit" class="btn btn-primary">Редактировать</a>
        </div>
      </div>
    `;
  } catch (err) {
    app.innerHTML = `<div class="error">Ошибка: ${err.message}</div>`;
  }
}