export const REASONS = ['button', 'broken', 'unneeded', 'other'] as const;
export const DETAIL_LENGTH = 500;

type Answer = { reason: string; detail: string };

export function readAnswer(form: FormData): Answer | { error: string } {
  const reason = form.get('reason');
  const text = form.get('detail') ?? '';
  // A field can also hold a file.
  if (
    typeof reason !== 'string' ||
    typeof text !== 'string' ||
    !(REASONS as readonly string[]).includes(reason)
  ) {
    return { error: 'Go back and pick a reason.' };
  }

  // A form sends each new line as two characters, but the text box counts it as one.
  const detail = text.replaceAll('\r\n', '\n').trim();
  if (detail.length > DETAIL_LENGTH) return { error: 'Go back and write a shorter text.' };

  return { reason, detail };
}

export async function saveAnswer(db: D1Database, { reason, detail }: Answer) {
  await db
    .prepare('INSERT INTO goodbyes (reason, detail) VALUES (?, ?)')
    .bind(reason, detail)
    .run();
}

// The privacy policy promises one year.
export async function deleteOldAnswers(db: D1Database) {
  await db.prepare("DELETE FROM goodbyes WHERE answered_on < date('now', '-1 year')").run();
}
