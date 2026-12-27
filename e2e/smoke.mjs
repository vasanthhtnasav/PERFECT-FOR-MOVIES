// Uses the real app the way a person would: sign up, log in, review, track.
import { chromium } from 'playwright';

const APP = 'http://localhost:5173';
const API = 'http://localhost:8080';

async function waitFor(url) {
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error(`${url} did not start`);
}

await waitFor(APP);
await waitFor(`${API}/api/v1/movies/all`);

const browser = await chromium.launch();
const page = await browser.newPage();
const user = `ci_${Date.now()}`;
try {
  await page.goto(`${APP}/register`);
  await page.fill('#username', user);
  await page.fill('#email', `${user}@example.com`);
  await page.fill('#password', 'secret1');
  await page.fill('#confirm', 'secret1');
  await page.click('button[type=submit]');
  await page.waitForSelector('text=Account created');

  await page.fill('#username', user);
  await page.fill('#password', 'secret1');
  await page.click('button[type=submit]');
  await page.waitForSelector('.movies-grid');

  await page.fill('input[type=search]', 'matrix');
  await page.press('input[type=search]', 'Enter');
  await page.click('.movie-card h3 a');
  await page.selectOption('select[aria-label="Tracking status"]', 'WATCHED');
  await page.selectOption('#rating', '9');
  await page.click('text=Post review');
  await page.waitForSelector('text=9 / 10 (1)');

  await page.click('nav >> text=Top List');
  await page.waitForSelector('.top-list >> text=The Matrix');
  await page.click('nav >> text=My List');
  await page.reload();
  await page.waitForSelector('text=Watched (1)');
  console.log('Whole app works');
} catch (error) {
  await page.screenshot({ path: 'failure.png', fullPage: true });
  throw error;
} finally {
  await browser.close();
}
