/**
 * Copyright 2015 - Present, Yahoo Inc.
 * Copyrights licensed under the New BSD License. See the accompanying LICENSE file for terms.
 */

/**
 * Add an event listener and get back a handle to remove it
 * @method listen
 * @param {EventTarget} target the target to listen on
 * @param {String} eventType the event type
 * @param {Function} handler the event handler
 * @return {Object} an object with a `remove` function
 */
const listen = (target, eventType, handler) => {
  target.addEventListener(eventType, handler);

  return {
    remove: () => {
      target.removeEventListener(eventType, handler);
    }
  };
};

export default listen;
