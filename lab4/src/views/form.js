import { getIdea, createIdea, updateIdea } from "../api.js";

export async function renderForm({ params }) {
  const app = document.getElementById("app");
  const isEdit = !!params.id;
  let idea = { title: "", status: "new" };

  if (isEdit) {
    app.innerHTML = '<p>Загрузка...</p>';
    try {
      idea = await getIdea(params.id);
    } catch (err) {
      app.innerHTML = `<div class="error">Ошибка: ${err.message}</div>`;
      return;
    }
  }

  app.innerHTML = `
    <div style="margin-bottom:16px">
      <a href="#/ideas" class="btn">← Назад</a>
    </div>
    <h2>${isEdit ? 'Редактировать' : 'Создать'} идею</h2>
    <form id="idea-form">
      <div class="field">
        <label>Название:</label>
        <input type="text" name="title" value="${idea.title}" required />
      </div>
      <div class="field">
        <label>Статус:</label>
        <select name="status">
          <option value="new" ${idea.status === 'new' ? 'selected' : ''}>Новая</option>
          <option value="approved" ${idea.status === 'approved' ? 'selected' : ''}>Одобрена</option>
          <option value="rejected" ${idea.status === 'rejected' ? 'selected' : ''}>Отклонена</option>
        </select>
      </div>
      <div class="actions">
        <button type="submit" class="btn btn-primary">${isEdit ? 'Сохранить' : 'Создать'}</button>
        <a href="#/ideas" class="btn">Отмена</a>
      </div>
    </form>
  `;

  const form = document.getElementById("idea-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.disabled = true;

    const data = {
      title: form.elements.title.value.trim(),
      status: form.elements.status.value,
    };

    if (!data.title) {
      alert("Введите название!");
      submitBtn.disabled = false;
      return;
    }

    try {
      if (isEdit) {
        await updateIdea(params.id, data);
      } else {
        await createIdea({ ...data, votes: 0, tags: [] });
      }
      location.hash = "#/ideas";
    } catch (err) {
      alert("Ошибка: " + err.message);
      submitBtn.disabled = false;
    }
  });
}