import notesRoutes from "./modules/notes/notes.routes.js";
import Fastify from "fastify";
import problemsRoutes from "./modules/problems/problems.routes.js";
import databasePlugin from "./plugins/database.js";

const app = Fastify({
  logger: true,
});

app.register(databasePlugin);
app.register(notesRoutes, { prefix: "/api" });

app.get("/health", async () => {
  return {
    status: "ok",
    service: "api",
  };
});

app.register(problemsRoutes, {
  prefix: "/api/problems",
});

export default app;
