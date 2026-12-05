// What tests of React tasks can do: render a component on the sandbox page and use it.

import type * as React from "react";
import type * as ReactDom from "react-dom";
import type * as ReactDomClient from "react-dom/client";
import { type Page, type Target, settle } from "@/lib/sandbox/dom";

type ReactModules = {
  react: typeof React;
  reactDom: typeof ReactDom;
  client: typeof ReactDomClient;
};

// Walks the elements a component returned, without rendering them, so tests can look at keys.
function collect(
  react: typeof React,
  node: unknown,
  type: unknown,
  found: React.ReactElement[],
): React.ReactElement[] {
  if (Array.isArray(node)) {
    for (const child of node as unknown[]) collect(react, child, type, found);
  } else if (react.isValidElement<{ children?: unknown }>(node)) {
    if (node.type === type) found.push(node);
    collect(react, node.props.children, type, found);
  }

  return found;
}

export function createReactKit({ react, reactDom, client }: ReactModules, page: Page) {
  const roots: ReactDomClient.Root[] = [];
  const { actions, report, takeError } = page;

  async function render(component: unknown, props: object = {}) {
    const container = page.document.createElement("div");
    page.document.body.append(container);
    const root = client.createRoot(container, {
      onUncaughtError: report,
      onCaughtError: () => undefined,
      onRecoverableError: () => undefined,
    });
    roots.push(root);

    const draw = async (nextProps: object) => {
      const element = react.isValidElement(component)
        ? component
        : react.createElement(component as React.FunctionComponent, nextProps);
      reactDom.flushSync(() => {
        root.render(element);
      });
      await settle();
      takeError();
    };
    await draw(props);

    return {
      container,
      html: () => container.innerHTML,
      text: (target?: Target) =>
        target === undefined ? actions.text(container) : actions.text(target, container),
      find: (selector: string) => container.querySelector(selector),
      findAll: (selector: string) => [...container.querySelectorAll(selector)],
      click: (target: Target) => actions.click(target, container),
      type: (target: Target, value: string) => actions.type(target, value, container),
      press: (target: Target, key: string) => actions.press(target, key, container),
      submit: (target: Target) => actions.submit(target, container),
      rerender: draw,
      unmount: async () => {
        reactDom.flushSync(() => {
          root.unmount();
        });
        await settle();
      },
    };
  }

  return {
    helpers: {
      React: react,
      render,
      findElements: (node: unknown, type: unknown) => collect(react, node, type, []),
    },
    dispose: async () => {
      for (const root of roots.splice(0)) {
        reactDom.flushSync(() => {
          root.unmount();
        });
      }
      await settle();
    },
  };
}
