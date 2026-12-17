"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Bug,
  Check,
  Circle,
  CircleCheck,
  CloudLightning,
  CodeXml,
  Download,
  Lightbulb,
  LockKeyhole,
  Map as MapIcon,
  Pencil,
  Printer,
  Radio,
  RotateCcw,
  ScanLine,
  Send,
  Trophy,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  contracts,
  evaluate,
  fresh,
  jobs,
  keyFor,
  restore,
  storageKey,
  unlocked,
  type Job,
  type Profile,
} from "@/lib/aurora/engine";
import { Bay, Robot } from "./bay";
import s from "./studio.module.css";

const views = ["work", "map", "folio"] as const;
type View = (typeof views)[number];
const icons = { work: CodeXml, map: MapIcon, folio: BriefcaseBusiness };
const roles = { wiring: "designer", mist: "pilot", rescue: "captain" } as const;
const awards = ["wiring", "mist", "rescue"] as const;
const isBoss = (id: Job) => id === "storm" || id === "rescue";
const isBug = (id: Job) => id === "wiring" || id === "mist";
const sheet = ".bay";

function download(content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "aurora.md";
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function Studio() {
  const t = useTranslations("Aurora");
  const [profile, setProfile] = useState(fresh);
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);
  const [view, setView] = useState<View>("work");
  const [feedback, setFeedback] = useState<"idle" | "retry" | "saved" | "scan">("idle");
  const [hint, setHint] = useState(false);
  const [example, setExample] = useState(false);
  const [rename, setRename] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        setProfile(restore(JSON.parse(localStorage.getItem(storageKey) ?? "null")));
      } catch {
        setOffline(true);
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  function save(change: Partial<Profile>) {
    const updated = { ...profile, ...change };
    setProfile(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }
  const { done, job, drafts, name } = profile;
  const completed = jobs.filter((id) => done[id]);
  const count = completed.length;
  const level = count >= 5 ? 3 : count >= 2 ? 2 : 1;
  const code = drafts[job] ?? done[job] ?? contracts[job].starter;
  const { scene, passed, errors, checks } = evaluate(job, code);
  const missing = checks.find((c) => !c.met);
  const next = jobs.find((id) => !done[id] && unlocked(id, done));
  const badge = isBoss(job) ? "boss" : isBug(job) ? "bug" : "job";
  const Icon = isBoss(job) ? CloudLightning : isBug(job) ? Bug : BriefcaseBusiness;
  const strength = (job === "storm" ? 3 : 0) + checks.filter((c) => !c.met).length;
  const accepted = done[job] === code;
  function open(id: Job) {
    if (!unlocked(id, done)) return;
    save({ job: id });
    setFeedback("idle");
    setHint(false);
    setExample(false);
    setView("work");
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "start" });
  }
  function edit(value: string) {
    save({ drafts: { ...drafts, [job]: value } });
    setFeedback("idle");
  }
  function submit() {
    if (!passed) {
      setFeedback("retry");
      return;
    }
    save({ done: { ...done, [job]: code } });
    setFeedback("saved");
  }
  function exportWork() {
    const pages = completed.map((id) =>
      [
        "## " + t(`${id}Title`),
        t(`${id}Client`),
        t(`${id}Brief`),
        "```css\n.bay {\n" +
          (done[id] ?? "")
            .split("\n")
            .map((line) => "  " + line)
            .join("\n") +
          "\n}\n```",
      ].join("\n\n"),
    );
    download(["# " + t("folio") + " · " + t("title"), ...pages].join("\n\n"));
  }
  function tile(id: Job) {
    const locked = !unlocked(id, done);
    const Mark = done[id]
      ? CircleCheck
      : locked
        ? LockKeyhole
        : isBoss(id)
          ? CloudLightning
          : isBug(id)
            ? Bug
            : Circle;
    return (
      <button
        key={id}
        className={s.node}
        data-earned={Boolean(done[id])}
        disabled={locked || !ready}
        onClick={() => {
          open(id);
        }}
      >
        <Mark aria-hidden="true" />
        <span>
          <strong>{t(`${id}Title`)}</strong>
          <small>
            {locked
              ? t("needs") +
                " · " +
                contracts[id].needs
                  .filter((key) => !done[key])
                  .map((key) => t(`${key}Title`))
                  .join(", ")
              : t(done[id] ? "done" : "ready")}
          </small>
        </span>
      </button>
    );
  }
  return (
    <div className={s.studio}>
      <Link href="/play" className={s.back} prefetch={false}>
        <ArrowLeft size={16} />
        {t("hall")}
      </Link>
      <div className={s.top}>
        <h1 ref={heading} tabIndex={-1}>
          {t("title")}
        </h1>
        <div className={s.tabs}>
          {views.map((v) => {
            const Tab = icons[v];
            return (
              <button
                key={v}
                aria-pressed={view === v}
                onClick={() => {
                  setView(v);
                }}
              >
                <Tab size={18} />
                {t(v)}
                {v === "folio" && count > 0 && <b>{count}</b>}
              </button>
            );
          })}
        </div>
      </div>
      <div
        className={s.progress}
        aria-label={t("map")}
        role="progressbar"
        aria-valuemax={jobs.length}
        aria-valuenow={count}
      >
        {jobs.map((id) => (
          <i key={id} data-filled={Boolean(done[id])} />
        ))}
      </div>
      {view === "work" && (
        <div className={s.grid}>
          <div className={s.left}>
            <div className={s.scene}>
              <Bay scene={scene} storm={isBoss(job) && !accepted} />
              <span className={s.live}>
                <Radio size={16} />
                {t("live")}
              </span>
              <span className={s.coordinates}>
                {isBoss(job)
                  ? t("phase", { n: job === "storm" ? "1" : "2" })
                  : "64° 08′ N · 21° 56′ W"}
              </span>
            </div>
            <div className={s.pet}>
              <Robot level={level} />
              <div>
                <div className={s.row}>
                  <strong>{name.trim() || fresh.name}</strong>
                  <button
                    disabled={!ready}
                    aria-label={t("rename")}
                    aria-expanded={rename}
                    onClick={() => {
                      setRename(!rename);
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                  <span className={s.tag}>{t("level", { n: String(level) })}</span>
                </div>
                {rename && (
                  <form
                    className={s.row}
                    onSubmit={(e) => {
                      e.preventDefault();
                      setRename(false);
                    }}
                  >
                    <input
                      aria-label={t("petName")}
                      maxLength={18}
                      value={name}
                      onChange={(e) => {
                        save({ name: e.target.value });
                      }}
                    />
                    <button aria-label={t("done")}>
                      <Check />
                    </button>
                  </form>
                )}
                <p>{t(level === 1 ? "pet1" : level === 2 ? "pet2" : "pet3")}</p>
                <div className={s.row}>
                  {level >= 2 && (
                    <button
                      onClick={() => {
                        setExample(!example);
                      }}
                      aria-expanded={example}
                    >
                      <BookOpen size={16} />
                      {t("example")}
                    </button>
                  )}
                  {level === 3 && (
                    <button
                      onClick={() => {
                        setFeedback("scan");
                      }}
                    >
                      <ScanLine size={16} />
                      {t("scan")}
                    </button>
                  )}
                </div>
                {example && (
                  <code>
                    {keyFor(checks[0].field)}: {checks[0].expected};
                  </code>
                )}
                {feedback === "scan" && (
                  <p role="status">
                    {errors.length
                      ? t("error", { lines: errors.join(", ") })
                      : missing
                        ? keyFor(missing.field) + " → " + missing.expected
                        : t("ok")}
                  </p>
                )}
              </div>
            </div>
          </div>
          <section className={s.panel}>
            <div className={s.row}>
              <span className={s.badge}>
                <Icon size={16} />
                {t(badge)} · {String(jobs.indexOf(job) + 1).padStart(2, "0")}/{jobs.length}
              </span>
              {done[job] && (
                <span className={s.tag}>
                  <Check size={14} />
                  {t("done")}
                </span>
              )}
            </div>
            <h2>{t(`${job}Title`)}</h2>
            <strong className={s.client}>{t(`${job}Client`)}</strong>
            <p>{t(`${job}Brief`)}</p>
            {isBoss(job) && (
              <div className={s.health}>
                <CloudLightning size={18} />
                {t("strength")} {strength}/6
                <div>
                  {Array.from({ length: 6 }, (_, i) => (
                    <i key={i} data-hit={i >= strength} />
                  ))}
                </div>
              </div>
            )}
            <ul aria-label={t("goals")} className={s.goals}>
              {checks.map(({ field, met, expected }) => (
                <li key={field} data-met={met}>
                  {met ? <CircleCheck size={16} aria-label={t("done")} /> : <Circle size={15} />}
                  {keyFor(field)}
                  <b>{isBoss(job) && !hint && !met ? "?" : expected}</b>
                  {field === "light" && <i style={{ backgroundColor: expected }} />}
                </li>
              ))}
            </ul>
            {job === "spark" && !done.spark && <p className={s.help}>{t("help")}</p>}
            <div className={s.editor}>
              <div>
                <CodeXml size={16} />
                {t("code")}
                <button
                  disabled={!ready}
                  aria-label={t("reset")}
                  title={t("reset")}
                  onClick={() => {
                    edit(contracts[job].starter);
                  }}
                >
                  <RotateCcw size={17} />
                </button>
              </div>
              <code>
                {sheet} {"{"}
              </code>
              <textarea
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                maxLength={500}
                rows={Math.max(2, contracts[job].fields.length)}
                aria-label={t("code")}
                value={code}
                disabled={!ready}
                onChange={(event) => {
                  edit(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                    event.preventDefault();
                    submit();
                  }
                }}
              />
              <code>{"}"}</code>
            </div>
            <div role="status" className={s.status}>
              {errors.length > 0
                ? t("error", { lines: errors.join(", ") })
                : feedback === "retry"
                  ? t("retry")
                  : accepted
                    ? t(job === "rescue" ? "victory" : "saved")
                    : null}
            </div>
            {hint && <p className={s.tip}>{t(`${job}Hint`)}</p>}
            <div className={s.actions}>
              {accepted ? (
                <button
                  className={s.primary}
                  onClick={() => {
                    if (next) open(next);
                    else setView("folio");
                  }}
                >
                  {next ? t("next") : t("folio")}
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button className={s.primary} disabled={!ready} onClick={submit}>
                  <Send size={17} />
                  {t(isBoss(job) ? "fight" : "send")}
                </button>
              )}
              <button
                onClick={() => {
                  setHint(!hint);
                }}
                aria-expanded={hint}
              >
                <Lightbulb size={18} />
                {t(hint ? "hide" : "hint")}
              </button>
            </div>
          </section>
        </div>
      )}
      {view === "map" && (
        <section className={s.panel}>
          <h2>
            {t("map")} · {count}/{jobs.length}
          </h2>
          <p>{t("mapLead")}</p>
          <div className={s.tree}>
            {tile("spark")}
            <div className={s.branches}>
              {(["wiring", "mist"] as const).map((id) => (
                <div key={id} className={s.branch}>
                  {tile(id === "wiring" ? "color" : "route")}
                  {tile(id)}
                  <span className={s.role} data-earned={Boolean(done[id])}>
                    {done[id] ? <Trophy /> : <LockKeyhole />}
                    {t(roles[id])}
                  </span>
                </div>
              ))}
            </div>
            {tile("storm")}
            {tile("rescue")}
            <span className={s.role} data-earned={Boolean(done.rescue)}>
              {done.rescue ? <Trophy /> : <LockKeyhole />}
              {t("captain")}
            </span>
          </div>
        </section>
      )}
      {view === "folio" && (
        <section className={s.collection}>
          <div className={s.top}>
            <h2>
              {t("folio")} · {count}/{jobs.length}
            </h2>
            {count > 0 && (
              <div className={s.actions}>
                <button onClick={exportWork}>
                  <Download size={18} />
                  {t("download")}
                </button>
                <button
                  onClick={() => {
                    window.print();
                  }}
                >
                  <Printer size={18} />
                  {t("print")}
                </button>
              </div>
            )}
          </div>
          <div className={s.row}>
            {awards
              .filter((id) => done[id])
              .map((id) => (
                <span className={s.tag} key={id}>
                  <Trophy size={16} />
                  {t(roles[id])}
                </span>
              ))}
          </div>
          {count === 0 && (
            <div className={s.panel}>
              <p>{t("empty")}</p>
              <button
                className={s.primary}
                onClick={() => {
                  open("spark");
                }}
              >
                {t("sparkTitle")}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
          <div className={s.gallery}>
            {completed.map((id) => (
              <article key={id} className={s.panel}>
                <Bay scene={evaluate(id, done[id] ?? "").scene} />
                <h3>{t(`${id}Title`)}</h3>
                <strong>{t(`${id}Client`)}</strong>
                <p>{t(`${id}Brief`)}</p>
                <pre>{done[id]}</pre>
                <button
                  onClick={() => {
                    open(id);
                  }}
                >
                  {t("edit")}
                  <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
      <p className={s.note}>{t(offline ? "volatile" : "local")}</p>
    </div>
  );
}
