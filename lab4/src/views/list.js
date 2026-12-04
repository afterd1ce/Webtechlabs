import { getIdeas, deleteIdea } from "../api.js";

export async function renderList() {
  const app = document.getElementById("app");
  app.innerHTML = '<p>Загрузка...</p>';
  
  try {
    const ideas = await getIdeas();
    if (ideas.length === 0) {
      app.innerHTML = '<div class="empty">Список пуст</div>';
      return;
    }
    
    app.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px">
        <h2>Список идей</h2>
        <a href="#/new" class="btn btn-primary">+ Новая идея</a>
      </div>
      <div class="list">
        ${ideas.map(idea => `
          <div class="card">
            <div>
              <h3><a href="#/ideas/${idea.id}">${idea.title}</a></h3>
              <span>Статус: ${idea.status} | Голосов: ${idea.votes}</span>
            </div>
            <div>
              <a href="#/ideas/${idea.id}/edit" class="btn">Ред.</a>
              <button class="btn btn-danger delete-btn" data-id="${idea.id}">Удалить</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    // Делегирование событий
    app.querySelector('.list').addEventListener('click', async (e) => {
      const btn = e.target.closest('.delete-btn');
      if (!btn) return;
      
      if (confirm("Вы уверены, что хотите удалить идею?")) {
        await deleteIdea(btn.dataset.id);
        renderList();
      }
    });
  } catch (err) {
    app.innerHTML = `<div class="error">Ошибка: ${err.message}</div>`;
  }
}