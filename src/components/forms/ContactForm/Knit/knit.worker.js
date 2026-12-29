import { createKnit } from './renderer';

let renderer;
self.onmessage = ({ data }) => {
  if (data.type === 'init') {
    if (typeof self.requestAnimationFrame === 'function') {
      renderer = createKnit(data.canvas, data.config, status => self.postMessage(status));
    }
    if (!renderer) self.postMessage('unsupported');
  } else {
    renderer?.update(data);
  }
};
