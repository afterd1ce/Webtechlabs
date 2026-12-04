import { createRouter } from "./router.js";
import { renderList } from "./views/list.js";
import { renderDetail } from "./views/detail.js";
import { renderForm } from "./views/form.js";

const routes = [
  { path: "/ideas", handler: renderList },
  { path: "/ideas/:id", handler: renderDetail },
  { path: "/new", handler: renderForm },
  { path: "/ideas/:id/edit", handler: renderForm },
];

createRouter(routes);