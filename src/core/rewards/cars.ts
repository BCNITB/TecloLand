/** Coches de Carrera y estrellas con las que se consiguen, de menos a más. */
export const CARS = [
  { id: 'classic', stars: 0 },
  { id: 'stripes', stars: 3 },
  { id: 'lightning', stars: 9 },
  { id: 'flower', stars: 18 },
  { id: 'star', stars: 30 },
  { id: 'rocket', stars: 45 },
] as const;

export type CarId = (typeof CARS)[number]['id'];
export const CAR_IDS: readonly CarId[] = CARS.map(({ id }) => id);

export const ownedCars = (stars: number): CarId[] =>
  CARS.filter((car) => car.stars <= stars).map(({ id }) => id);

/** El elegido, si ya se tiene. */
export const carFor = (id: CarId, stars: number): CarId => (ownedCars(stars).includes(id) ? id : CARS[0].id);

/** Siguiente coche y estrellas que faltan; `null` si ya están todos. */
export function nextCar(stars: number): { id: CarId; missing: number } | null {
  const next = CARS.find((car) => car.stars > stars);
  return next ? { id: next.id, missing: next.stars - stars } : null;
}

/** Coches que se acaban de conseguir al pasar de unas estrellas a otras. */
export const newCars = (before: number, after: number): CarId[] =>
  CARS.filter(({ stars }) => stars > before && stars <= after).map(({ id }) => id);
