import { describe, expect, it } from 'vitest';

import { parallaxTarget } from '../components/pointer-parallax';

describe('parallaxTarget', () => {
  it('maps the page centre to 0 and the corners to -1 / 1', () => {
    expect(parallaxTarget(500, 400, 1000, 800)).toEqual({ mx: 0, my: 0 });
    expect(parallaxTarget(0, 0, 1000, 800)).toEqual({ mx: -1, my: -1 });
    expect(parallaxTarget(1000, 800, 1000, 800)).toEqual({ mx: 1, my: 1 });
  });

  it('clamps outside the viewport and ignores an empty viewport', () => {
    expect(parallaxTarget(-50, 2000, 1000, 800)).toEqual({ mx: -1, my: 1 });
    expect(parallaxTarget(10, 10, 0, 0)).toEqual({ mx: 0, my: 0 });
  });
});
