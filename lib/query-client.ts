import { QueryClient, environmentManager } from "@tanstack/react-query";

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data stays fresh for a minute: coming back to the tab within that time does not
        // fetch it again.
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
