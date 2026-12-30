/**
 * Copyright 2015 - Present, Yahoo Inc.
 * Copyrights licensed under the New BSD License. See the accompanying LICENSE file for terms.
 */

import listen from './listen';

/**
 * Listen to window resize, calling the handler at most once per animation frame
 * @method listenResize
 * @param {Function} handler the resize handler
 * @return {Object} an object with a `remove` function
 */
const listenResize = (handler) => {
  let frame = null;

  const listener = listen(window, 'resize', () => {
    if (frame === null) {
      frame = window.requestAnimationFrame(() => {
        frame = null;
        handler();
      });
    }
  });

  return {
    remove: () => {
      listener.remove();
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
    }
  };
};

export default listenResize;
