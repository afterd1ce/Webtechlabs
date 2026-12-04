let ideas = [
  { id: 1, title: "Тёмная тема для корпоративного портала", status: "approved", tags: ["ui", "ux"], votes: 42 },
  { id: 2, title: "Бот-помощник для онбординга новых сотрудников", status: "new", tags: ["automation", "hr"], votes: 17 },
  { id: 3, title: "Электронный документооборот без бумаги", status: "approved", tags: ["ecm", "process"], votes: 88 }
];

let nextId = 4;

module.exports = {
  getAll: () => ideas,
  getById: (id) => ideas.find(i => i.id === Number(id)),
  create: (data) => {
    const newIdea = { id: nextId++, ...data };
    ideas.push(newIdea);
    return newIdea;
  },
  update: (id, data) => {
    const index = ideas.findIndex(i => i.id === Number(id));
    if (index === -1) return null;
    ideas[index] = { ...ideas[index], ...data };
    return ideas[index];
  },
  delete: (id) => {
    const index = ideas.findIndex(i => i.id === Number(id));
    if (index === -1) return false;
    ideas.splice(index, 1);
    return true;
  }
};