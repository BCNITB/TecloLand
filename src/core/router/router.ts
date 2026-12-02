export const ROUTES = [
  'home',
  'lessons',
  'lesson',
  'games',
  'game',
  'speedTest',
  'profile',
  'adults',
  'settings',
  'voiceTest',
  'keyTest',
  'gameDemo',
] as const;

export type Route = (typeof ROUTES)[number];
/** Las del menú; a las pruebas se llega desde los ajustes y a cada lección, desde la lista. */
export const NAV_ROUTES = [
  'home',
  'lessons',
  'games',
  'speedTest',
  'profile',
  'settings',
] as const satisfies readonly Route[];
export type Unsubscribe = () => void;

/** Convierte el hash de la URL en una ruta; lo desconocido lleva al inicio. */
export function parseRoute(hash: string): Route {
  const [path] = segments(hash);
  return ROUTES.find((route) => route === path) ?? 'home';
}

/** Lo que sigue a la ruta: `#/lesson/<id>`, `#/game/<juego>/<lección>`. Vacío si no hay nada. */
export function parseParam(hash: string): string {
  return segments(hash).slice(1).join('/');
}

function segments(hash: string): string[] {
  return hash.replace(/^#\/?/, '').split('/');
}

export function routeHref(route: Route, param = ''): string {
  const base = route === 'home' ? '#/' : `#/${route}`;
  return param === '' ? base : `${base}/${param}`;
}

export function subscribeRoute(fn: (route: Route) => void): Unsubscribe {
  const listener = () => fn(parseRoute(window.location.hash));
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}
