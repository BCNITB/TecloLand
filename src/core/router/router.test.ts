import { describe, expect, it, vi } from 'vitest';
import { parseParam, parseRoute, routeHref, ROUTES, subscribeRoute } from './router';

describe('router', () => {
  it('cada ruta se recupera desde su enlace', () => {
    for (const route of ROUTES) expect(parseRoute(routeHref(route))).toBe(route);
  });

  it.each(['', '#', '#/', '#/nada', '#/toString'])('%j lleva al inicio', (hash) => {
    expect(parseRoute(hash)).toBe('home');
  });

  it('admite la barra final', () => {
    expect(parseRoute('#/games/')).toBe('games');
  });

  it('separa la ruta de su parámetro', () => {
    const href = routeHref('lesson', 'home-01-fj');
    expect(parseRoute(href)).toBe('lesson');
    expect(parseParam(href)).toBe('home-01-fj');
    expect(parseParam('#/lesson/')).toBe('');
    expect(parseParam('#/game/balloons/home-01-fj')).toBe('balloons/home-01-fj');
  });

  it('avisa de los cambios hasta cancelar la suscripción', () => {
    const fn = vi.fn();
    const unsubscribe = subscribeRoute(fn);
    window.location.hash = '#/games';
    window.dispatchEvent(new Event('hashchange'));
    expect(fn).toHaveBeenLastCalledWith('games');
    fn.mockClear();
    unsubscribe();
    window.dispatchEvent(new Event('hashchange'));
    expect(fn).not.toHaveBeenCalled();
  });
});
