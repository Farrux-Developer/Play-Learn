import { describe, expect, it } from "vitest";
import { simulate } from "@/lib/games/backend/simulate";
import { compile } from "@/lib/games/compile";
import { routeTraffic } from "@/lib/games/backend/traffic";

const routeAll = 'function route() { return "menu"; }';

describe("the simulation", () => {
  it("hands back the functions the code declares", () => {
    const functions = compile("function pick() { return 2; }", ["pick"]);
    expect(functions.pick?.()).toBe(2);
  });

  it("reports a function the code does not declare", () => {
    expect(simulate("route", "function rout() {}", routeTraffic, routeAll).error).toEqual({
      kind: "missing",
      name: "route",
    });
  });

  it("reports an error thrown by the code, and a syntax error", () => {
    const thrown = simulate(
      "route",
      "function route(r) { return r.nope.length; }",
      routeTraffic,
      routeAll,
    );
    expect(thrown.error).toMatchObject({ kind: "thrown", name: "TypeError" });
    expect(simulate("route", "function route( {", routeTraffic, routeAll).error).toMatchObject({
      kind: "thrown",
      name: "SyntaxError",
    });
  });

  it("gives the code copies, so changing a request changes nothing", () => {
    const meddling = 'function route(r) { r.path = "/x"; return "menu"; }';
    const result = simulate("route", meddling, routeTraffic, routeAll);
    expect(result.packets.map((packet) => packet.path)).toEqual(
      routeTraffic.map((request) => request.path),
    );
  });

  it("starts each run afresh: state the code keeps does not carry over", () => {
    const counting = 'let n = 0; function route() { n += 1; return n === 1 ? "menu" : "orders"; }';
    const first = simulate("route", counting, routeTraffic, routeAll);
    const second = simulate("route", counting, routeTraffic, routeAll);
    expect(second.packets).toEqual(first.packets);
  });

  it("runs in strict mode", () => {
    const sloppy = 'function route() { undeclared = 1; return "menu"; }';
    expect(simulate("route", sloppy, routeTraffic, routeAll).error).toMatchObject({
      kind: "thrown",
      name: "ReferenceError",
    });
  });
});
