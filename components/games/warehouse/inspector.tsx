"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { SliderRow } from "@/components/games/mission/slider-row";
import { GameEditor } from "@/components/games/game-editor";
import { RichLine } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { FloorDraft } from "@/content/warehouse-schema";
import { withValue } from "@/lib/games/warehouse/draft";
import {
  FIELD_LIMITS,
  type Floor,
  type FloorNode,
  type RouteRule,
  nodeOf,
  onward,
  runsCode,
} from "@/lib/games/warehouse/layout";
import type { CodeTask } from "@/lib/code-pieces";
import { methods } from "@/lib/games/warehouse/timeline";

const control = "h-11 min-w-0 rounded-sm border bg-background px-2 text-base sm:text-sm";

// The route table of a gate without code: a method, a path, and the desk the parcel goes to.
function Routes({
  node,
  names,
  routes,
  onChange,
}: {
  node: FloorNode;
  names: readonly string[];
  routes: readonly RouteRule[];
  onChange: (routes: RouteRule[]) => void;
}) {
  const t = useTranslations("Game.warehouse.inspector");
  const id = useId();
  const change = (index: number, part: Partial<RouteRule>) => {
    onChange(routes.map((rule, place) => (place === index ? { ...rule, ...part } : rule)));
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium" id={id}>
        {t("fields.routes")}
      </p>
      <ol aria-labelledby={id} className="flex flex-col gap-2">
        {routes.map((rule, index) => (
          <li
            key={index}
            aria-label={t("routeRow", { number: index + 1 })}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-2 rounded-tile border bg-muted/40 p-2 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <label className="flex flex-col gap-1 text-xs">
              {t("routeMethod")}
              <select
                className={control}
                value={rule.method}
                onChange={(event) => {
                  const method = methods.find((known) => known === event.target.value);
                  if (method) change(index, { method });
                }}
              >
                {methods.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-1 text-xs">
              {t("routePath")}
              <input
                className={`${control} font-mono`}
                value={rule.path}
                spellCheck={false}
                autoCapitalize="none"
                onChange={(event) => {
                  change(index, { path: event.target.value });
                }}
              />
            </label>
            <label className="col-span-2 flex min-w-0 flex-col gap-1 text-xs sm:col-span-1">
              {t("routeTo")}
              <select
                className={`${control} font-mono`}
                value={rule.to}
                onChange={(event) => {
                  change(index, { to: event.target.value });
                }}
              >
                {!names.includes(rule.to) && <option value={rule.to}>{rule.to}</option>}
                {names.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <Button
              type="button"
              variant="outline"
              size="icon-touch"
              aria-label={t("removeRoute", { number: index + 1 })}
              onClick={() => {
                onChange(routes.filter((_, place) => place !== index));
              }}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        size="touch"
        className="self-start"
        disabled={routes.length >= FIELD_LIMITS.routes.max}
        data-testid={`add-route-${node.id}`}
        onClick={() => {
          onChange([...routes, { method: "GET", path: "/", to: names[0] ?? "" }]);
        }}
      >
        <Plus aria-hidden="true" />
        {t("addRoute")}
      </Button>
    </div>
  );
}

// The machine the learner has chosen: what it does, its fields, its code and the functions that the
// code may call.
export function Inspector({
  floor,
  node,
  place,
  draft,
  code,
  canEdit,
  task,
  onDraft,
  onRun,
}: {
  floor: Floor;
  node: FloorNode | undefined;
  place: string;
  draft: FloorDraft;
  // What the machine runs: the learner's own code, or the mission's.
  code: string;
  canEdit: boolean;
  // What its code is built from, unless there is a mistake to find in it.
  task: CodeTask | undefined;
  onDraft: (draft: FloorDraft) => void;
  onRun: () => void;
}) {
  const t = useTranslations("Game.warehouse");
  if (!node) return <p className="text-sm text-muted-foreground">{t("inspector.empty")}</p>;
  const { settings, fields } = node;
  const names = onward(floor, node.id).flatMap((id) => nodeOf(floor, id)?.name ?? []);

  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="inspector" data-node={node.id}>
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{place}</h3>
        <p className="text-sm text-muted-foreground">{t(`machineAbout.${node.kind}`)}</p>
      </div>
      {fields.includes("routes") && (
        <Routes
          node={node}
          names={names}
          routes={settings.routes ?? []}
          onChange={(routes) => {
            onDraft(withValue(draft, node.id, "routes", routes));
          }}
        />
      )}
      {(["capacity", "ttl"] as const)
        .filter((field) => fields.includes(field))
        .map((field) => (
          <SliderRow
            key={field}
            label={t(`inspector.fields.${field}`)}
            value={settings[field] ?? FIELD_LIMITS[field].min}
            min={FIELD_LIMITS[field].min}
            max={FIELD_LIMITS[field].max}
            step={1}
            onChange={(value) => {
              onDraft(withValue(draft, node.id, field, value));
            }}
          />
        ))}
      {runsCode(node) && canEdit && (
        <>
          {(settings.functions ?? []).map((name) => (
            <p key={name} className="text-sm leading-6 text-muted-foreground">
              <RichLine text={t(`api.${name}`)} />
            </p>
          ))}
          <GameEditor
            id={`code-${node.id}`}
            label={t("inspector.code", { place })}
            fileName={`${node.id}.js`}
            value={code}
            onChange={(value) => {
              onDraft({ ...draft, code: { ...draft.code, [node.id]: value } });
            }}
            onRun={onRun}
            task={task}
          />
        </>
      )}
      {runsCode(node) && !canEdit && (
        <pre
          tabIndex={0}
          aria-label={t("inspector.fixedCode", { place })}
          className="max-h-64 overflow-auto rounded-tile border bg-muted p-3 font-mono text-xs leading-5"
        >
          <code>{code}</code>
        </pre>
      )}
      {!runsCode(node) && fields.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("inspector.noCode")}</p>
      )}
    </div>
  );
}
