export const ROUTES = ['home', 'lessons', 'games', 'profile', 'settings'] as const;

export type Route = (typeof ROUTES)[number];
export type Unsubscribe = () => void;

/** Convierte el hash de la URL en una ruta; lo desconocido lleva al inicio. */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '');
  return ROUTES.find((route) => route === path) ?? 'home';
}

export function routeHref(route: Route): string {
  return route === 'home' ? '#/' : `#/${route}`;
}

export function subscribeRoute(fn: (route: Route) => void): Unsubscribe {
  const listener = () => fn(parseRoute(window.location.hash));
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}
