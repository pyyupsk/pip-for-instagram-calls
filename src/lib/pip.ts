export function createPip({
  select,
  onChange,
}: Readonly<{
  select: () => HTMLVideoElement | undefined;
  onChange: (active: boolean) => void;
}>) {
  let target: HTMLVideoElement | null = null;
  let wasDisabled = false;
  let busy = false;
  const listeners = new AbortController();
  const { signal } = listeners;

  function releaseTarget() {
    if (target !== null) target.disablePictureInPicture = wasDisabled;
    target = null;
  }

  function sync() {
    const active = Boolean(document.pictureInPictureElement);
    onChange(active);
    if (!active) releaseTarget();
  }

  async function toggle(): Promise<
    { ok: true } | { ok: false; error: 'noVideo' | 'denied' | 'failed' }
  > {
    if (busy || signal.aborted) return { ok: true };
    busy = true;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return { ok: true };
      }

      const video = select();
      if (!video) return { ok: false, error: 'noVideo' };

      releaseTarget();
      target = video;
      wasDisabled = video.disablePictureInPicture;
      video.disablePictureInPicture = false;
      await video.requestPictureInPicture();

      if (signal.aborted && document.pictureInPictureElement === video)
        await document.exitPictureInPicture();
      return { ok: true };
    } catch (error) {
      const denied = (error as Error | null)?.name === 'NotAllowedError';

      return { ok: false, error: denied ? 'denied' : 'failed' };
    } finally {
      busy = false;
      if (!signal.aborted) sync();
    }
  }

  document.addEventListener('enterpictureinpicture', sync, { capture: true, signal });
  document.addEventListener('leavepictureinpicture', sync, { capture: true, signal });

  function dispose() {
    listeners.abort();
    // The open window keeps playing. Its video goes away with the call.
    releaseTarget();
  }

  return { toggle, dispose };
}
