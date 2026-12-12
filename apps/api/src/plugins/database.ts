import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { db, pool } from "../database/index.js";

declare module "fastify" {
  interface FastifyInstance {
    db: typeof db;
  }
}

const databasePlugin: FastifyPluginAsync = fp(
  async (fastify) => {
    fastify.decorate("db", db);

    fastify.addHook("onClose", async () => {
      await pool.end();
    });
  },
  {
    name: "database",
  },
);

export default databasePlugin;
