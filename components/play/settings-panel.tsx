"use client";

import { SettingsIcon } from "lucide-react";
import { type Locale, useLocale, useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { GameDialog } from "@/components/game/game-dialog";
import { Button } from "@/components/ui/button";
import { routing } from "@/i18n/routing";
import { TUNING_RANGE } from "@/lib/play/physics";
import {
  colourSchemes,
  defaultSettings,
  dprLimits,
  drawDistances,
  keyLayouts,
  type PlaySettings,
  qualities,
  SENSITIVITY,
  SIGNALS,
  uiScales,
} from "@/lib/play/settings";
import { usePlaySettings } from "@/store/play-settings-store";

type ChoiceProps<T extends string | number> = {
  label: string;
  options: readonly T[];
  value: T;
  name: (option: T) => ReactNode;
  // The language an option is written in, where that is not the page's.
  langOf?: (option: T) => string | undefined;
  onChange: (option: T) => void;
};

// A few options side by side: radio buttons, so the arrow keys move between them.
function Choice<T extends string | number>({
  label,
  options,
  value,
  name,
  langOf,
  onChange,
}: ChoiceProps<T>) {
  const id = useId();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <ChoiceRow key={option} className="min-w-11 gap-2 px-3 text-sm" lang={langOf?.(option)}>
            <input
              type="radio"
              name={id}
              value={option}
              checked={option === value}
              onChange={() => {
                onChange(option);
              }}
              className={choiceInput}
            />
            <span className="flex items-center gap-2">{name(option)}</span>
          </ChoiceRow>
        ))}
      </div>
    </fieldset>
  );
}

type SwitchProps = { label: string; isOn: boolean; onChange: (isOn: boolean) => void };

function Switch({ label, isOn, onChange }: SwitchProps) {
  return (
    <ChoiceRow className="text-sm">
      <input
        type="checkbox"
        checked={isOn}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
        className={choiceInput}
      />
      <span>{label}</span>
    </ChoiceRow>
  );
}

type SliderProps = {
  label: string;
  value: number;
  range: { min: number; max: number; step: number };
  text: string;
  onChange: (value: number) => void;
};

function Slider({ label, value, range, text, onChange }: SliderProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="tabular-nums">
          {text}
        </output>
      </div>
      <input
        id={id}
        type="range"
        {...range}
        value={value}
        aria-valuetext={text}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        className="h-11 w-full cursor-pointer accent-wood"
      />
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t pt-4">
      <h3 className="text-lg">{title}</h3>
      {children}
    </section>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <p className="text-sm leading-6 text-muted-foreground">{children}</p>
);

// A number in the settings: one decimal at most, with the page's own comma or point.
const oneDecimal = (value: number, locale: Locale) =>
  String(Math.round(value * 10) / 10).replace(".", locale === "en" ? "." : ",");

type SettingsPanelProps = {
  onClose: () => void;
  onLanguage: (locale: Locale) => void;
  // In a game: whether its physics may be changed. In the hall the physics is not shown.
  physics?: "tunable" | "fixed";
  // What else the panel offers in a game: pause, restart, leave.
  actions?: ReactNode;
};

// The settings of the hall and of every 3D game, one panel for both. Every change works at once
// and is kept in this browser.
export function SettingsPanel({ onClose, onLanguage, physics, actions }: SettingsPanelProps) {
  const t = useTranslations("Play.settings");
  const tl = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  const id = useId();
  const settings = usePlaySettings((state) => state.settings);
  const change = usePlaySettings((state) => state.change);
  const reset = usePlaySettings((state) => state.reset);
  const { tuning } = settings;
  const number = (value: number) => oneDecimal(value, locale);
  const percent = (value: number) => t("percent", { value: String(Math.round(value * 100)) });
  const motion =
    settings.reducedMotion === null ? "system" : settings.reducedMotion ? "less" : "full";
  const set =
    <Key extends keyof PlaySettings>(key: Key) =>
    (value: PlaySettings[Key]) => {
      change({ [key]: value });
    };

  return (
    <GameDialog labelledBy={id} onCancel={onClose}>
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="text-heading">
          {t("title")}
        </h2>
        <Button type="button" variant="outline" size="touch" onClick={onClose}>
          {t("close")}
        </Button>
      </div>

      {actions}

      <Group title={t("graphics")}>
        <Choice
          label={t("quality")}
          options={qualities}
          value={settings.quality}
          name={(option) => t(`qualities.${option}`)}
          onChange={set("quality")}
        />
        <Note>{t("autoNote")}</Note>
        <div className="grid gap-2">
          <Switch label={t("shadows")} isOn={settings.shadows} onChange={set("shadows")} />
          <Switch label={t("antialias")} isOn={settings.antialias} onChange={set("antialias")} />
          <Switch label={t("effects")} isOn={settings.effects} onChange={set("effects")} />
        </div>
        <Choice
          label={t("drawDistance")}
          options={drawDistances}
          value={settings.drawDistance}
          name={(option) => t(`distances.${option}`)}
          onChange={set("drawDistance")}
        />
        <Choice
          label={t("dpr")}
          options={dprLimits}
          value={settings.dprLimit}
          name={(option) => t("dprValue", { value: number(option) })}
          onChange={set("dprLimit")}
        />
      </Group>

      <Group title={t("controls")}>
        <Choice
          label={t("layout")}
          options={keyLayouts}
          value={settings.layout}
          name={(option) => t(`layouts.${option}`)}
          onChange={set("layout")}
        />
        <Note>{t("layoutNote")}</Note>
        <Slider
          label={t("mouse")}
          value={settings.mouseSensitivity}
          range={SENSITIVITY}
          text={percent(settings.mouseSensitivity)}
          onChange={set("mouseSensitivity")}
        />
        <Slider
          label={t("touch")}
          value={settings.touchSensitivity}
          range={SENSITIVITY}
          text={percent(settings.touchSensitivity)}
          onChange={set("touchSensitivity")}
        />
        <div className="grid gap-2">
          <Switch label={t("invert")} isOn={settings.invertY} onChange={set("invertY")} />
          <Switch label={t("shake")} isOn={settings.cameraShake} onChange={set("cameraShake")} />
        </div>
      </Group>

      <Group title={t("interface")}>
        <Choice
          label={t("uiScale")}
          options={uiScales}
          value={settings.uiScale}
          name={percent}
          onChange={set("uiScale")}
        />
        <Choice
          label={t("motion")}
          options={["system", "full", "less"] as const}
          value={motion}
          name={(option) => t(`motions.${option}`)}
          onChange={(option) => {
            change({ reducedMotion: option === "system" ? null : option === "less" });
          }}
        />
        <Choice
          label={t("colours")}
          options={colourSchemes}
          value={settings.colours}
          name={(option) => (
            <>
              <svg viewBox="0 0 44 14" aria-hidden="true" className="h-3.5 w-11">
                <circle cx="7" cy="7" r="6" fill={SIGNALS[option].goal} />
                <rect x="16" y="1" width="12" height="12" rx="2" fill={SIGNALS[option].movable} />
                <path d="M37.500 1l6 12h-12z" fill={SIGNALS[option].gate} />
              </svg>
              {t(`schemes.${option}`)}
            </>
          )}
          onChange={set("colours")}
        />
        <Note>{t("coloursNote")}</Note>
        <Choice
          label={t("language")}
          options={routing.locales}
          value={locale}
          name={(option) => tl(`names.${option}`)}
          langOf={(option) => option}
          onChange={onLanguage}
        />
      </Group>

      {physics && (
        <Group title={t("physics")}>
          {physics === "tunable" ? (
            <>
              <Slider
                label={t("gravity")}
                value={tuning.gravity}
                range={TUNING_RANGE.gravity}
                text={t("gravityValue", { value: number(tuning.gravity) })}
                onChange={(gravity) => {
                  change({ tuning: { ...tuning, gravity } });
                }}
              />
              <Slider
                label={t("jumpHeight")}
                value={tuning.jumpHeight}
                range={TUNING_RANGE.jumpHeight}
                text={t("jumpValue", { value: number(tuning.jumpHeight) })}
                onChange={(jumpHeight) => {
                  change({ tuning: { ...tuning, jumpHeight } });
                }}
              />
              <Slider
                label={t("bounce")}
                value={tuning.bounce}
                range={TUNING_RANGE.bounce}
                text={percent(tuning.bounce)}
                onChange={(bounce) => {
                  change({ tuning: { ...tuning, bounce } });
                }}
              />
            </>
          ) : (
            <Note>
              {t("physicsFixed", {
                gravity: t("gravityValue", { value: number(defaultSettings.tuning.gravity) }),
                jump: t("jumpValue", { value: number(defaultSettings.tuning.jumpHeight) }),
              })}
            </Note>
          )}
          <Note>{t("physicsNote")}</Note>
        </Group>
      )}

      <Button type="button" variant="ghost" size="touch" className="self-start" onClick={reset}>
        {t("reset")}
      </Button>
    </GameDialog>
  );
}

// The gear that opens the settings, in the hall and in every game.
export function SettingsButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("Play.shell");

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-touch"
      aria-label={t("settings")}
      title={t("settings")}
      onClick={onClick}
    >
      <SettingsIcon aria-hidden="true" className="size-5" />
    </Button>
  );
}
