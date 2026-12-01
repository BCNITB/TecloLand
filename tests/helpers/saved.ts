import type { Page } from '@playwright/test';

/** Los perfiles que hay en IndexedDB, como texto. */
export const savedText = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const request = indexedDB.open('tecloland');
        request.onerror = () => reject(new Error('IndexedDB'));
        request.onsuccess = () => {
          const db = request.result;
          const all = db.transaction('profiles').objectStore('profiles').getAll();
          all.onsuccess = () => {
            db.close();
            resolve(JSON.stringify(all.result));
          };
        };
      }),
  );
