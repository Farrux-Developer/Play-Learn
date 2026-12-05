const rules = new Intl.PluralRules("ru");

// A Russian word in the form that agrees with `count`: plural(2, ["день", "дня", "дней"]).
export function plural(count: number, [one, few, many]: readonly [string, string, string]): string {
  const category = rules.select(count);
  const word = category === "one" ? one : category === "few" ? few : many;

  return `${count} ${word}`;
}
