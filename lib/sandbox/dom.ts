// A page inside the sandbox. A Web Worker has no DOM, so linkedom provides one. This file adds
// what linkedom lacks and gives tests ways to act like a user.

import { parseHTML } from "linkedom/worker";
import { formatValue } from "@/lib/sandbox/format";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

export type PageWindow = Window & typeof globalThis;

export type Target = string | Element;

type Output = (line: string) => void;

// What a property that holds text makes of any other value, as in a browser: 5 becomes "5".
function asText(value: unknown): string {
  return String(value);
}

// Defines a property on a prototype, replacing whatever linkedom has there.
function define(
  target: object,
  name: string,
  property: { get: (this: Element) => unknown; set?: (this: Element, value: unknown) => void },
) {
  Object.defineProperty(target, name, { configurable: true, enumerable: true, ...property });
}

function inputType(element: Element): string {
  return (element.getAttribute("type") ?? "text").toLowerCase();
}

function isToggle(element: Element): boolean {
  return element.tagName === "INPUT" && ["checkbox", "radio"].includes(inputType(element));
}

function optionValue(option: Element): string {
  return option.getAttribute("value") ?? option.textContent.trim();
}

function namedElements(form: Element) {
  const list = [...form.querySelectorAll("input, select, textarea, button")];
  // Like the browser's collection, elements can be reached by name or id.
  const byName: Record<string, Element> = {};
  for (const element of list) {
    for (const key of [element.getAttribute("name"), element.id]) {
      if (key && !(key in list)) byName[key] ??= element;
    }
  }

  return Object.assign(list, byName, {
    namedItem: (name: string) => byName[name] ?? null,
  });
}

const patched = new WeakSet<object>();

// linkedom shares one prototype per kind of element, so each needs patching only once.
function patchElements(document: Document) {
  const prototypeOf = (tag: string) => Object.getPrototypeOf(document.createElement(tag)) as object;
  const input = prototypeOf("input");
  if (patched.has(input)) return;
  patched.add(input);

  define(input, "type", {
    get() {
      return inputType(this);
    },
    set(value) {
      this.setAttribute("type", asText(value));
    },
  });
  define(input, "checked", {
    get() {
      return this.hasAttribute("checked");
    },
    set(value) {
      this.toggleAttribute("checked", Boolean(value));
    },
  });
  define(input, "value", {
    get() {
      return this.getAttribute("value") ?? (isToggle(this) ? "on" : "");
    },
    set(value) {
      this.setAttribute("value", value === null ? "" : asText(value));
    },
  });

  const select = prototypeOf("select");
  define(select, "value", {
    get() {
      const options = [...this.querySelectorAll("option")];
      const chosen = options.find((option) => option.hasAttribute("selected")) ?? options.at(0);

      return chosen ? optionValue(chosen) : "";
    },
    set(value) {
      for (const option of this.querySelectorAll("option")) {
        option.toggleAttribute("selected", optionValue(option) === asText(value));
      }
    },
  });
  const option = prototypeOf("option");
  define(option, "value", {
    get() {
      return optionValue(this);
    },
    set(value) {
      this.setAttribute("value", asText(value));
    },
  });
  define(option, "selected", {
    get() {
      return this.hasAttribute("selected");
    },
    set(value) {
      this.toggleAttribute("selected", Boolean(value));
    },
  });

  for (const prototype of [input, select, prototypeOf("textarea"), prototypeOf("button")]) {
    define(prototype, "form", {
      get() {
        return this.closest("form");
      },
    });
  }
  const form = prototypeOf("form");
  define(form, "elements", {
    get() {
      return namedElements(this);
    },
  });
  Object.defineProperty(form, "reset", {
    configurable: true,
    value(this: Element) {
      for (const field of this.querySelectorAll("input, textarea")) {
        if (isToggle(field)) field.removeAttribute("checked");
        else if (!["submit", "button"].includes(inputType(field))) {
          (field as HTMLInputElement).value = "";
        }
      }
      for (const options of this.querySelectorAll("select")) {
        for (const item of options.querySelectorAll("option")) item.removeAttribute("selected");
      }
    },
  });
}

function createStorage(): Storage {
  const items = new Map<string, string>();

  return {
    get length() {
      return items.size;
    },
    clear: () => {
      items.clear();
    },
    getItem: (key: string) => items.get(key) ?? null,
    key: (index: number) => [...items.keys()][index] ?? null,
    removeItem: (key: string) => {
      items.delete(key);
    },
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
}

// What `new FormData(form)` reads from a form on the sandbox page.
class PageFormData {
  readonly #entries: [string, string][] = [];

  constructor(form?: Element) {
    for (const field of form?.querySelectorAll("input, select, textarea") ?? []) {
      const name = field.getAttribute("name");
      if (!name || field.hasAttribute("disabled")) continue;
      if (isToggle(field) && !field.hasAttribute("checked")) continue;
      this.append(name, (field as HTMLInputElement).value);
    }
  }

  append(name: string, value: unknown) {
    this.#entries.push([name, asText(value)]);
  }

  delete(name: string) {
    for (let index = this.#entries.length - 1; index >= 0; index -= 1) {
      if (this.#entries[index]?.[0] === name) this.#entries.splice(index, 1);
    }
  }

  set(name: string, value: unknown) {
    this.delete(name);
    this.append(name, value);
  }

  get(name: string): string | null {
    return this.#entries.find(([key]) => key === name)?.[1] ?? null;
  }

  getAll(name: string): string[] {
    return this.#entries.filter(([key]) => key === name).map(([, value]) => value);
  }

  has(name: string): boolean {
    return this.#entries.some(([key]) => key === name);
  }

  entries() {
    return this.#entries.map(([key, value]): [string, string] => [key, value])[Symbol.iterator]();
  }

  keys() {
    return this.#entries.map(([key]) => key)[Symbol.iterator]();
  }

  values() {
    return this.#entries.map(([, value]) => value)[Symbol.iterator]();
  }

  [Symbol.iterator]() {
    return this.entries();
  }

  forEach(callback: (value: string, key: string) => void) {
    for (const [key, value] of this.#entries) callback(value, key);
  }
}

// Waits for the work that an action set off, such as React re-rendering.
export async function settle(): Promise<void> {
  for (let round = 0; round < 4; round += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

// Sets a property the way the browser does for user input: past any watcher on the element
// itself, which is how React notices that the value changed.
function setByUser(element: Element, name: "value" | "checked", value: string | boolean) {
  let prototype = Object.getPrototypeOf(element) as object | null;
  while (prototype) {
    const property = Object.getOwnPropertyDescriptor(prototype, name);
    if (property?.set) {
      property.set.call(element, value);
      return;
    }
    prototype = Object.getPrototypeOf(prototype) as object | null;
  }
  Reflect.set(element, name, value);
}

export function createPage(html: string, output: Output, messages: SandboxMessages) {
  const dom = parseHTML(
    `<!doctype html><html><head></head><body>${html}</body></html>`,
  ) as unknown as { window: PageWindow; document: Document };
  const { window, document } = dom;
  patchElements(document);

  // Errors thrown by event listeners, which a browser would only print.
  const errors: unknown[] = [];
  const BaseEvent = window.Event;
  class KeyboardEvent extends BaseEvent {
    readonly key: string;
    constructor(type: string, init: KeyboardEventInit = {}) {
      super(type, init);
      this.key = init.key ?? "";
    }
  }
  class MouseEvent extends BaseEvent {}
  class SubmitEvent extends BaseEvent {
    readonly submitter: Element | null;
    constructor(type: string, init: EventInit & { submitter?: Element } = {}) {
      super(type, init);
      this.submitter = init.submitter ?? null;
    }
  }
  const localStorage = createStorage();
  const alert = (message?: unknown) => {
    output(`alert: ${typeof message === "string" ? message : formatValue(message, messages)}`);
  };
  const shared = {
    KeyboardEvent,
    MouseEvent,
    SubmitEvent,
    FormData: PageFormData,
    localStorage,
    alert,
    confirm: () => true,
    prompt: () => null,
  };
  for (const [name, value] of Object.entries({
    ...shared,
    location: { href: "about:blank", protocol: "about:", pathname: "blank", search: "", hash: "" },
    // React tests elements against this class.
    HTMLIFrameElement: (Reflect.get(window, "HTMLIFrameElement") as unknown) ?? BaseEvent,
  })) {
    Object.defineProperty(window, name, { configurable: true, writable: true, value });
  }
  // React checks for this to decide that the page fires `input` events.
  Reflect.set(document, "oninput", null);
  Object.defineProperty(document, "readyState", { configurable: true, value: "complete" });

  function find(target: Target, root: ParentNode = document): Element {
    if (typeof target !== "string") return target;
    const element =
      target === "body" && root === document ? document.body : root.querySelector(target);
    if (!element) throw new Error(fill(messages.domNotFound, { target }));

    return element;
  }

  function takeError() {
    if (errors.length > 0) throw errors.shift();
  }

  // Returns false when a listener called `preventDefault`.
  function fire(element: Element, event: Event): boolean {
    element.dispatchEvent(event);
    takeError();

    return !event.defaultPrevented;
  }

  const bubbling = { bubbles: true, cancelable: true };

  function submitForm(form: Element, submitter?: Element) {
    fire(form, new SubmitEvent("submit", { ...bubbling, submitter }));
  }

  async function click(target: Target, root?: ParentNode) {
    const element = find(target, root);
    if (!element.hasAttribute("disabled")) {
      const toggle = isToggle(element) ? (element as HTMLInputElement) : undefined;
      const before = toggle?.checked ?? false;
      if (toggle) {
        const radio = inputType(toggle) === "radio";
        const name = toggle.getAttribute("name");
        if (radio && name) {
          const scope = toggle.closest("form") ?? document.body;
          for (const other of scope.querySelectorAll(`input[type="radio"][name="${name}"]`)) {
            if (other !== toggle) setByUser(other, "checked", false);
          }
        }
        setByUser(toggle, "checked", radio || !before);
      }
      const proceed = fire(element, new MouseEvent("click", bubbling));
      if (toggle) {
        if (!proceed) setByUser(toggle, "checked", before);
        else if (toggle.checked !== before) {
          fire(toggle, new BaseEvent("input", { bubbles: true }));
          fire(toggle, new BaseEvent("change", { bubbles: true }));
        }
      } else if (proceed) {
        const submits =
          (element.tagName === "BUTTON" &&
            (element.getAttribute("type") ?? "submit") === "submit") ||
          (element.tagName === "INPUT" && inputType(element) === "submit");
        const form = submits ? element.closest("form") : null;
        if (form) submitForm(form, element);
      }
    }
    await settle();
    takeError();
  }

  async function type(target: Target, text: string, root?: ParentNode) {
    const element = find(target, root);
    if (!element.hasAttribute("disabled")) {
      setByUser(element, "value", text);
      fire(element, new BaseEvent("input", { bubbles: true }));
      fire(element, new BaseEvent("change", { bubbles: true }));
    }
    await settle();
    takeError();
  }

  async function press(target: Target, key: string, root?: ParentNode) {
    const element = find(target, root);
    const proceed = fire(element, new KeyboardEvent("keydown", { ...bubbling, key }));
    const form = element.tagName === "INPUT" ? element.closest("form") : null;
    if (proceed && key === "Enter" && form) submitForm(form);
    fire(element, new KeyboardEvent("keyup", { ...bubbling, key }));
    await settle();
    takeError();
  }

  async function submit(target: Target, root?: ParentNode) {
    const element = find(target, root);
    const form = element.closest("form");
    if (!form) throw new Error(messages.domNotForm);
    submitForm(form);
    await settle();
    takeError();
  }

  function text(target: Target = "body", root?: ParentNode): string {
    return find(target, root).textContent.replace(/\s+/g, " ").trim();
  }

  return {
    window,
    document,
    // Names the learner's code can use besides plain JavaScript.
    globals: {
      window,
      document,
      Event: BaseEvent,
      CustomEvent: window.CustomEvent,
      ...shared,
    },
    // Names test snippets can use.
    helpers: {
      document,
      window,
      $: (selector: string) => document.querySelector(selector),
      $$: (selector: string) => [...document.querySelectorAll(selector)],
      click: (target: Target) => click(target),
      type: (target: Target, value: string) => type(target, value),
      press: (target: Target, key: string) => press(target, key),
      submit: (target: Target) => submit(target),
      text: (target?: Target) => text(target),
    },
    actions: { find, click, type, press, submit, text },
    // Records an error that happened outside the test's own calls.
    report: (error: unknown) => {
      errors.push(error);
    },
    takeError,
  };
}

export type Page = ReturnType<typeof createPage>;
