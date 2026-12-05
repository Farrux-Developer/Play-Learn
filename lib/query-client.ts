import { QueryClient, environmentManager } from "@tanstack/react-query";

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data stays fresh for a minute, so the browser does not refetch
        // what the server has just rendered.
        staleTime: 60 * 1000,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

// The server gets a new client per call, so requests never share a cache.
// The browser keeps one client for the lifetime of the page.
export function getQueryClient(onServer = environmentManager.isServer()): QueryClient {
  if (onServer) return makeQueryClient();

  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
