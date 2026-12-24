import { expect, test } from 'bun:test';

import { pickVideo } from './pick-video';

function video(width: number, state: Readonly<Record<string, unknown>> = {}) {
  const track = { readyState: 'live', enabled: true };
  const element = document.createElement('video');
  const playing = {
    readyState: 4,
    paused: false,
    videoWidth: 480,
    srcObject: { getVideoTracks: () => [track] },
    getBoundingClientRect: () => ({ width, height: 1 }),
  };
  for (const [name, value] of Object.entries({ ...playing, ...state })) {
    Object.defineProperty(element, name, { value });
  }
  document.body.append(element);

  return element;
}

function hidden(width: number) {
  const element = video(width);
  element.style.visibility = 'hidden';

  return element;
}

const ended = { getVideoTracks: () => [{ readyState: 'ended', enabled: true }] };

test('returns nothing when the call has no video', () => {
  expect(pickVideo([])).toBeUndefined();
});

test('returns the largest video', () => {
  const large = video(900);

  expect(pickVideo([video(100), large, video(400)])).toBe(large);
});

test.each([
  ['has no picture yet', () => video(900, { readyState: 0 })],
  ['is paused', () => video(900, { paused: true })],
  ['is hidden', () => hidden(900)],
  ['has ended', () => video(900, { srcObject: ended })],
])('skips a video that %s', (_name, larger) => {
  const playing = video(100);

  expect(pickVideo([larger(), playing])).toBe(playing);
});
