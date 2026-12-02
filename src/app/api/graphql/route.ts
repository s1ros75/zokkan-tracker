import { createGraphQLServer } from '@/server/yoga';

const server = createGraphQLServer();

function handle(request: Request) {
  return server.handleRequest(request, {});
}

export { handle as GET, handle as POST };
