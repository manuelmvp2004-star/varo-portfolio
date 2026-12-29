'use client';

import { useEffect, useRef } from 'react';
import './Knit.css';

const Knit = ({
  color = '#36313d',
  accentColor = '#f4f1ec',
  pattern = 'snow',
  stitchSize = 22,
  tilt = 32,
  blur = 0.6,
  lightAngle = 125,
  sheen = 0.6,
  fuzz = 0.6,
  folds = 0.6,
  grain = 0.05,
  bloom = 0.35,
  speed = 0.5,
  cursorFocus = true,
  cursorPress = 0.35,
  intro = true,
  className = ''
}) => {
  const hostRef = useRef(null);
  const send = useRef(null);
  const settings = {
    color,
    accentColor,
    pattern,
    stitchSize,
    tilt,
    blur,
    lightAngle,
    sheen,
    fuzz,
    folds,
    grain,
    bloom,
    speed,
    cursorFocus,
    cursorPress
  };
  const live = useRef(settings);
  useEffect(() => {
    live.current = settings;
    send.current?.({ type: 'settings', settings });
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = host.closest('[data-form-card]') ?? host;
    let canvas;
    let worker;
    let renderer;
    let disposed = false;
    let visible = true;
    let releaseTouch;
    let watchdog;
    const size = () => ({width: host.clientWidth, height: host.clientHeight, dpr: window.devicePixelRatio || 1});
    const config = () => ({reduce, intro, size: size(), visible, settings: live.current});
    const makeCanvas = () => {
      canvas = document.createElement('canvas');
      canvas.className = 'knit-canvas';
      host.replaceChildren(canvas);
    };
    const status = value => {
      if (disposed) return;
      clearTimeout(watchdog);
      host.toggleAttribute('data-knit-ready', value === 'ready');
    };
    const fallback = async () => {
      if (disposed || renderer) return;
      worker?.terminate();
      worker = undefined;
      clearTimeout(watchdog);
      send.current = null;
      const { createKnit } = await import('./renderer');
      if (disposed || renderer) return;
      makeCanvas();
      renderer = createKnit(canvas, config(), status);
      send.current = renderer?.update;
    };

    // Isolate driver startup and the lighting passes from typing and scrolling.
    if (typeof Worker !== 'undefined' && HTMLCanvasElement.prototype.transferControlToOffscreen) {
      try {
        makeCanvas();
        worker = new Worker(new URL('./knit.worker.js', import.meta.url), {type: 'module'});
        worker.onmessage = ({data}) => data === 'unsupported' ? fallback() : status(data);
        worker.onerror = fallback;
        const surface = canvas.transferControlToOffscreen();
        worker.postMessage({type: 'init', canvas: surface, config: config()}, [surface]);
        send.current = message => worker?.postMessage(message);
        watchdog = setTimeout(fallback, 6000);
      } catch {
        void fallback();
      }
    } else {
      void fallback();
    }

    const moveCursor = (clientX, clientY, pressed = false) => {
      if (!visible) return;
      const rect = host.getBoundingClientRect();
      send.current?.({type: 'move', x: clientX - rect.left, y: clientY - rect.top, pressed});
    };
    const onLeave = () => send.current?.({type: 'leave'});
    const onPointerLeave = event => {
      if (event.pointerType !== 'touch') onLeave();
    };
    const onMove = event => {
      if (event.pointerType !== 'touch') moveCursor(event.clientX, event.clientY);
    };
    const onTouch = event => {
      if (event.touches.length !== 1) return;
      window.clearTimeout(releaseTouch);
      const { clientX, clientY } = event.touches[0];
      moveCursor(clientX, clientY, event.type === 'touchstart');
    };
    const onTouchEnd = () => {
      window.clearTimeout(releaseTouch);
      releaseTouch = window.setTimeout(onLeave, 240);
    };
    const observer = new ResizeObserver(() => send.current?.({type: 'size', size: size()}));
    observer.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      send.current?.({type: 'visible', visible});
    });
    io.observe(host);
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
      stage.addEventListener('touchstart', onTouch, { passive: true });
      stage.addEventListener('touchmove', onTouch, { passive: true });
      stage.addEventListener('touchend', onTouchEnd);
      stage.addEventListener('touchcancel', onTouchEnd);
    }
    return () => {
      disposed = true;
      clearTimeout(watchdog);
      send.current = null;
      worker?.terminate();
      renderer?.dispose();
      canvas?.remove();
      host.removeAttribute('data-knit-ready');
      observer.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('touchstart', onTouch);
      stage.removeEventListener('touchmove', onTouch);
      stage.removeEventListener('touchend', onTouchEnd);
      stage.removeEventListener('touchcancel', onTouchEnd);
      window.clearTimeout(releaseTouch);
    };
  }, [intro]);

  return <div ref={hostRef} className={('knit ' + className).trim()} />;
};

export default Knit;
