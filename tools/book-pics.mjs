/* Makes the small pictures of hairstyles and clothes in the hero's book again, from the real 3D heroes.
   Run it after a change to the heroes, hair or clothes, on a page where game 2 is open:
     import {bookPics} from './tools/book-pics.mjs'; await bookPics(page, 'assets/ui');
   page is a Playwright page. only (optional) limits it, for example ['hs','head']. */
import fs from 'fs';
import path from 'path';
export async function bookPics(page, dir, only) {
  const all = await page.evaluate(() => nkGame._pics());
  let n = 0;
  for (const kind of Object.keys(all)) {
    if (only && !only.includes(kind)) continue;
    for (const v of all[kind]) for (const sex of ['f', 'm']) {
      const url = await page.evaluate(([k, x, b]) => nkGame._pic(k, x, b), [kind, v, sex]);
      fs.writeFileSync(path.join(dir, `th_${kind}_${v}_${sex}.webp`), Buffer.from(url.split(',')[1], 'base64'));
      n++;
    }
  }
  return n;
}
