import { beforeEach, expect, test } from 'bun:test';

import { createPip } from './pip';

// The DOM library has no picture-in-picture, so this plays the browser's part.
let open: HTMLVideoElement | null = null;

function setOpen(video: HTMLVideoElement | null) {
  const element = video ?? open;
  open = video;
  element?.dispatchEvent(
    new Event(video ? 'enterpictureinpicture' : 'leavepictureinpicture', { bubbles: true }),
  );
}

Object.defineProperty(document, 'pictureInPictureElement', { get: () => open });

function setup(request?: (video: HTMLVideoElement) => Promise<void>) {
  const video = document.createElement('video');
  video.disablePictureInPicture = true;
  video.requestPictureInPicture = async () => {
    if (request) await request(video);
    setOpen(video);

    return {} as PictureInPictureWindow;
  };
  document.body.replaceChildren(video);

  const states: boolean[] = [];
  const pip = createPip({ select: () => video, onChange: (active) => states.push(active) });

  return { video, pip, states };
}

beforeEach(() => {
  open = null;
  document.exitPictureInPicture = async () => setOpen(null);
});

test('opens the video although the page forbids it, and reports it', async () => {
  const { video, pip, states } = setup();

  expect(await pip.toggle()).toEqual({ ok: true });
  expect(open).toBe(video);
  expect(video.disablePictureInPicture).toBe(false);
  expect(states.at(-1)).toBe(true);
});

test('closes the window and puts the ban back', async () => {
  const { video, pip } = setup();

  await pip.toggle();
  await pip.toggle();

  expect(open).toBeNull();
  expect(video.disablePictureInPicture).toBe(true);
});

test('puts the ban back when the browser closes the window', async () => {
  const { video, pip, states } = setup();

  await pip.toggle();
  setOpen(null);

  expect(video.disablePictureInPicture).toBe(true);
  expect(states.at(-1)).toBe(false);
});

test('reports a call without video', async () => {
  const pip = createPip({ select: () => undefined, onChange: () => {} });

  expect(await pip.toggle()).toEqual({ ok: false, error: 'noVideo' });
});

test.each([
  ['denied', 'NotAllowedError'],
  ['failed', 'InvalidStateError'],
] as const)('reports %s and puts the ban back', async (error, name) => {
  const { video, pip } = setup(async () => {
    throw new DOMException('', name);
  });

  expect(await pip.toggle()).toEqual({ ok: false, error });
  expect(video.disablePictureInPicture).toBe(true);
});

test('reports a window that does not close', async () => {
  const { pip } = setup();
  document.exitPictureInPicture = async () => {
    throw new DOMException('', 'InvalidStateError');
  };

  await pip.toggle();

  expect(await pip.toggle()).toEqual({ ok: false, error: 'failed' });
});

test('asks the browser once for two quick clicks', async () => {
  const gate = Promise.withResolvers<void>();
  let requests = 0;
  const { pip } = setup(() => {
    requests += 1;
    return gate.promise;
  });

  const opening = pip.toggle();
  await pip.toggle();
  gate.resolve();
  await opening;

  expect(requests).toBe(1);
});

test('closes a window that opens after the call ended', async () => {
  const gate = Promise.withResolvers<void>();
  const { video, pip } = setup(() => gate.promise);

  const opening = pip.toggle();
  pip.dispose();
  gate.resolve();
  await opening;

  expect(open).toBeNull();
  expect(video.disablePictureInPicture).toBe(true);
});

test('leaves an open window alone when the call ends, and stops reporting', async () => {
  const { video, pip, states } = setup();
  await pip.toggle();

  pip.dispose();
  expect(open).toBe(video);

  setOpen(null);
  expect(states.at(-1)).toBe(true);
});
