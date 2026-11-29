export type Vars = Readonly<Record<string, string | number>>;

/** Una variable que no llega se deja a la vista: se nota al probar. */
export function format(text: string, vars: Vars = {}): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole));
}
