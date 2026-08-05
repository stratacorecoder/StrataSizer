import React, { useEffect, useRef, useState } from 'react';
import { LANDING_MEDIA } from '../../constants/landingMedia';

/**
 * Smooth hero scrub: bake video frames to an ImageBitmap strip once,
 * then paint by mouse X (avoids laggy MP4 seeking).
 */
export const HeroVideoScrub: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<ImageBitmap[]>([]);
  const pointerRatioRef = useRef(0.5);
  const displayIndexRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.crossOrigin = 'anonymous';
    video.src = LANDING_MEDIA.heroScrub;

    const frames: ImageBitmap[] = [];
    const MAX_FRAMES = 96;

    const bake = async () => {
      try {
        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve();
          video.onerror = () => reject(new Error('video load failed'));
        });
        if (cancelled) return;

        const duration = video.duration;
        if (!Number.isFinite(duration) || duration <= 0) {
          throw new Error('invalid duration');
        }

        const count = Math.min(MAX_FRAMES, Math.max(24, Math.ceil(duration * 20)));
        const w = video.videoWidth || 512;
        const h = video.videoHeight || 512;
        const offscreen = document.createElement('canvas');
        // Cap bake resolution for speed / memory
        const scale = Math.min(1, 720 / Math.max(w, h));
        offscreen.width = Math.max(1, Math.round(w * scale));
        offscreen.height = Math.max(1, Math.round(h * scale));
        const ctx = offscreen.getContext('2d', { alpha: true });
        if (!ctx) throw new Error('no 2d context');

        // Seek through the clip and capture frames
        for (let i = 0; i < count; i++) {
          if (cancelled) return;
          const t = (i / Math.max(1, count - 1)) * Math.max(0.001, duration - 0.05);
          await new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              video.removeEventListener('seeked', onSeeked);
              window.clearTimeout(timer);
              resolve();
            };
            const onSeeked = () => finish();
            video.addEventListener('seeked', onSeeked);
            const timer = window.setTimeout(finish, 180);
            try {
              video.currentTime = t;
            } catch {
              finish();
            }
          });

          ctx.clearRect(0, 0, offscreen.width, offscreen.height);
          ctx.drawImage(video, 0, 0, offscreen.width, offscreen.height);
          const bmp = await createImageBitmap(offscreen);
          frames.push(bmp);
        }

        if (cancelled) {
          frames.forEach((f) => f.close());
          return;
        }

        framesRef.current = frames;
        setReady(true);
      } catch {
        if (!cancelled) setFailed(true);
        frames.forEach((f) => f.close());
      }
    };

    void bake();

    return () => {
      cancelled = true;
      framesRef.current.forEach((f) => f.close());
      framesRef.current = [];
      video.src = '';
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const paint = (index: number) => {
      const frames = framesRef.current;
      if (!frames.length) return;
      const frame = frames[Math.max(0, Math.min(frames.length - 1, index))];
      if (!frame) return;

      if (canvas.width !== frame.width || canvas.height !== frame.height) {
        canvas.width = frame.width;
        canvas.height = frame.height;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frame, 0, 0);
    };

    paint(Math.round((framesRef.current.length - 1) * pointerRatioRef.current));

    const onMove = (e: MouseEvent) => {
      pointerRatioRef.current = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
    };

    const tick = () => {
      const frames = framesRef.current;
      if (frames.length) {
        const target = pointerRatioRef.current * (frames.length - 1);
        // Ease toward target for buttery feel
        displayIndexRef.current += (target - displayIndexRef.current) * 0.22;
        paint(Math.round(displayIndexRef.current));
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [ready]);

  // Fallback: native video scrub if bake fails
  if (failed) {
    return <HeroVideoScrubFallback />;
  }

  return (
    <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
      {!ready && (
        <video
          src={LANDING_MEDIA.heroScrub}
          muted
          playsInline
          preload="auto"
          className="w-[min(52vw,420px)] sm:w-[min(42vw,480px)] md:w-[min(38vw,520px)] h-auto max-h-[52vh] object-contain opacity-80"
        />
      )}
      <canvas
        ref={canvasRef}
        className={`w-[min(52vw,420px)] sm:w-[min(42vw,480px)] md:w-[min(38vw,520px)] h-auto max-h-[52vh] object-contain ${
          ready ? 'opacity-100' : 'opacity-0 absolute'
        }`}
        aria-hidden
      />
    </div>
  );
};

/** Lightweight seek fallback if frame baking fails. */
const HeroVideoScrubFallback: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const targetRef = useRef(0.5);
  const displayRef = useRef(0.5);
  const durationRef = useRef(0);
  const seekingRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onMeta = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        durationRef.current = video.duration;
        void video.play().then(() => video.pause()).catch(() => video.pause());
      }
    };

    const onSeeked = () => {
      seekingRef.current = false;
    };

    const onMove = (e: MouseEvent) => {
      targetRef.current = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
    };

    const tick = () => {
      displayRef.current += (targetRef.current - displayRef.current) * 0.18;
      const duration = durationRef.current;
      if (duration && !seekingRef.current && video) {
        const next = displayRef.current * duration;
        if (Math.abs(video.currentTime - next) > 0.04) {
          seekingRef.current = true;
          try {
            video.currentTime = next;
          } catch {
            seekingRef.current = false;
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    video.addEventListener('loadedmetadata', onMeta);
    video.addEventListener('seeked', onSeeked);
    window.addEventListener('mousemove', onMove, { passive: true });
    if (video.readyState >= 1) onMeta();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      video.removeEventListener('loadedmetadata', onMeta);
      video.removeEventListener('seeked', onSeeked);
      window.removeEventListener('mousemove', onMove);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
      <video
        ref={videoRef}
        src={LANDING_MEDIA.heroScrub}
        muted
        playsInline
        preload="auto"
        className="w-[min(52vw,420px)] sm:w-[min(42vw,480px)] md:w-[min(38vw,520px)] h-auto max-h-[52vh] object-contain"
      />
    </div>
  );
};

export default HeroVideoScrub;
