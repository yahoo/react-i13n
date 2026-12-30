/**
 * @jest-environment jsdom
 */
/**
 * Copyright 2015 - Present, Yahoo Inc.
 * Copyrights licensed under the New BSD License. See the accompanying LICENSE file for terms.
 */

import listen from '../listen';
import listenResize from '../listenResize';

describe('listen', () => {
  it('should call the handler until removed', () => {
    const target = document.createElement('a');
    const handler = jest.fn();
    const listener = listen(target, 'click', handler);

    target.dispatchEvent(new Event('click'));
    expect(handler).toHaveBeenCalledTimes(1);

    listener.remove();
    target.dispatchEvent(new Event('click'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('should let the handler prevent the default action', () => {
    const target = document.createElement('a');
    listen(target, 'click', (e) => e.preventDefault());

    const event = new Event('click', { cancelable: true });
    target.dispatchEvent(event);
    expect(event.defaultPrevented).toEqual(true);
  });
});

describe('listenResize', () => {
  let frames;

  beforeEach(() => {
    frames = new Map();
    let id = 0;
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      id += 1;
      frames.set(id, callback);
      return id;
    });
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((frame) => frames.delete(frame));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const runFrames = () => {
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach((callback) => callback());
  };

  it('should call the handler once per frame', () => {
    const handler = jest.fn();
    const listener = listenResize(handler);

    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    expect(handler).not.toHaveBeenCalled();
    runFrames();
    expect(handler).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new Event('resize'));
    runFrames();
    expect(handler).toHaveBeenCalledTimes(2);
    listener.remove();
  });

  it('should drop a pending call when removed', () => {
    const handler = jest.fn();
    const listener = listenResize(handler);

    window.dispatchEvent(new Event('resize'));
    listener.remove();
    runFrames();
    window.dispatchEvent(new Event('resize'));
    runFrames();
    expect(handler).not.toHaveBeenCalled();
  });
});
