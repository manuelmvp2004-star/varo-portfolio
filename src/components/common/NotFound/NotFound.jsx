'use client';

// Adapted from React Bits by David Haz. See public/notices/react-bits.txt.
import { useEffect, useRef } from 'react';

import { createField } from './field';
import './NotFound.css';

const NotFound = ({
  code = '404',
  title = 'Página no encontrada.',
  message = 'Puede que el enlace haya cambiado o que la página ya no exista.',
  homeHref = '/',
  homeLabel = 'Volver al inicio',
  secondary,
  accent = '#3d7dff',
  theme = 'dark',
  density = 1,
  particleSize = 1,
  depth = 1,
  tilt = 1,
  drift = 1,
  dissolve = 0.8,
  cursorForce = 1,
  cursorRadius = 1,
  intro = true,
  fontFamily = "Geist, Inter, 'Helvetica Neue', Arial, sans-serif",
  fontWeight = 500,
  thickness = 1,
  className = ''
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;
    const field = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : createField(canvas, root, {
      code,
      accent,
      theme,
      density,
      particleSize,
      depth,
      tilt,
      drift,
      dissolve,
      cursorForce,
      cursorRadius,
      intro,
      fontFamily: getComputedStyle(root).fontFamily || fontFamily,
      fontWeight,
      thickness
    });
    root.classList.toggle('is-plain', !field);
    return () => field?.dispose();
  }, [
    code,
    accent,
    theme,
    density,
    particleSize,
    depth,
    tilt,
    drift,
    dissolve,
    cursorForce,
    cursorRadius,
    intro,
    fontFamily,
    fontWeight,
    thickness
  ]);

  return (
    <div
      ref={rootRef}
      className={`not-found not-found--${theme}${intro ? ' not-found--intro' : ''} is-plain ${className}`.trim()}
      style={{ '--nf-accent': accent }}
    >
      <div className="not-found__art">
        <canvas ref={canvasRef} className="not-found__field" aria-hidden="true" />
        <span className="not-found__code">{code}</span>
      </div>
      <div className="not-found__copy">
        <h1 className="not-found__title">{title}</h1>
        <p className="not-found__message">{message}</p>
        <div className="not-found__actions">
          <a className="not-found__home" href={homeHref}>
            {homeLabel}
          </a>
          {secondary}
        </div>
      </div>
    </div>
  );
};

export default NotFound;
