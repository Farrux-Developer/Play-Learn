// Everything the learner's code may import. Each module is loaded only when a task needs it,
// so a bundler puts every one into a chunk of its own.

export type ModuleLoaders = Readonly<Record<string, () => Promise<unknown>>>;

// React ships as CommonJS: what `require` returns is the namespace's default export.
function commonJs(namespace: object): unknown {
  return "default" in namespace ? namespace.default : namespace;
}

export const sandboxModules: ModuleLoaders = {
  react: async () => commonJs(await import("react")),
  "react/jsx-runtime": async () => commonJs(await import("react/jsx-runtime")),
  "react-dom": async () => commonJs(await import("react-dom")),
  "react-dom/client": async () => commonJs(await import("react-dom/client")),
  three: () => import("three"),
};
