const storage = require("../storage/memory");

exports.getAll = (query) => {
  let result = storage.getAll();
  if (query.q) {
    result = result.filter(i => i.title.toLowerCase().includes(query.q.toLowerCase()));
  }
  if (query.status) {
    result = result.filter(i => i.status === query.status);
  }
  return result;
};

exports.getById = (id) => {
  const idea = storage.getById(id);
  if (!idea) {
    const err = new Error("Идея не найдена");
    err.status = 404;
    throw err;
  }
  return idea;
};

exports.create = (data) => storage.create(data);

exports.update = (id, data) => {
  const updated = storage.update(id, data);
  if (!updated) {
    const err = new Error("Идея не найдена");
    err.status = 404;
    throw err;
  }
  return updated;
};

exports.delete = (id) => {
  const deleted = storage.delete(id);
  if (!deleted) {
    const err = new Error("Идея не найдена");
    err.status = 404;
    throw err;
  }
};