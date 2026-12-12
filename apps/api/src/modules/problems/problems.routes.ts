import type { FastifyPluginAsync } from "fastify";

const problemsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async () => {
    return {
      problems: [],
    };
  });
};

export default problemsRoutes;
