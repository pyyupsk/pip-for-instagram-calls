import { Database } from 'bun:sqlite';
import { beforeEach, expect, mock, test } from 'bun:test';

const migration = await Bun.file(
  `${import.meta.dir}/../migrations/0001_create_goodbyes.sql`,
).text();

let db: Database;
let allowed = true;

// A stand-in for D1 with the real table, so the real SQL runs.
const env = {
  ANSWERS: { limit: async () => ({ success: allowed }) },
  DB: {
    prepare(sql: string) {
      const run = async (...values: string[]) => db.query(sql).run(...values);
      return { bind: (...values: string[]) => ({ run: () => run(...values) }), run };
    },
  },
};

mock.module('cloudflare:workers', () => ({ env }));
mock.module('@astrojs/cloudflare/handler', () => ({ handle: () => new Response() }));

const { POST } = await import('./pages/goodbye/send');
const { default: worker } = await import('./worker');

function send(fields: Record<string, string | Blob>) {
  const body = new FormData();
  for (const [name, value] of Object.entries(fields)) body.append(name, value);

  return POST({
    request: new Request('https://pip.fasu.dev/goodbye/send/', { method: 'POST', body }),
    redirect: (location: string, status: number) =>
      new Response(null, { status, headers: { location } }),
  } as never) as Promise<Response>;
}

const rows = () => db.query('SELECT reason, detail FROM goodbyes').all();

beforeEach(() => {
  db = new Database(':memory:');
  db.run(migration);
  allowed = true;
});

test('stores an answer and thanks in the same language', async () => {
  const response = await send({ reason: 'broken', detail: " it's\r\nbroken ", lang: 'th' });

  expect(response.headers.get('location')).toBe('/th/goodbye/thanks/');
  expect(rows()).toEqual([{ reason: 'broken', detail: "it's\nbroken" }]);
});

test('takes 500 characters with new lines, and not 501', async () => {
  expect((await send({ reason: 'other', detail: `a\r\n${'b'.repeat(498)}` })).status).toBe(303);
  expect((await send({ reason: 'other', detail: 'a'.repeat(501) })).status).toBe(400);
  expect(rows()).toHaveLength(1);
});

test.each([
  ['no reason', { detail: 'x' }],
  ['an unknown reason', { reason: 'toString' }],
  ['a file as the reason', { reason: new Blob(['x']) }],
  ['a file as the text', { reason: 'other', detail: new Blob(['x']) }],
])('refuses %s', async (_name, fields) => {
  expect((await send(fields)).status).toBe(400);
  expect(rows()).toEqual([]);
});

test('stores nothing over the limit', async () => {
  allowed = false;

  expect((await send({ reason: 'other' })).status).toBe(429);
  expect(rows()).toEqual([]);
});

test('sends an unknown language to English', async () => {
  const response = await send({ reason: 'other', lang: '//evil.example' });

  expect(response.headers.get('location')).toBe('/en/goodbye/thanks/');
});

test('deletes only the answers older than one year', async () => {
  for (const age of ["'-1 year', '-1 day'", "'-1 year'", "'-0 days'"]) {
    db.run(`INSERT INTO goodbyes (reason, detail, answered_on)
      VALUES ('other', ${JSON.stringify(age).replaceAll("'", "''").replaceAll('"', "'")}, date('now', ${age}))`);
  }

  await worker.scheduled({} as never, env as never);

  expect(rows()).toHaveLength(2);
});
