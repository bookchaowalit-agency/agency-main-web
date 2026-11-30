// Game controllers (Xbox / PlayStation / Steam Deck pads in a console or PC browser) through the standard
// Gamepad API mapping: D-pad or left stick move, A / Cross opens, B / Circle goes back. The bridge turns
// these into the same keys the /tv grid already understands (arrows, Enter-as-click, Escape).

export type PadAction = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'select' | 'back';

// Standard mapping indexes: 0 A/Cross, 1 B/Circle, 12-15 D-pad up/down/left/right.
const BUTTONS: [number, PadAction][] = [[0, 'select'], [1, 'back'], [12, 'ArrowUp'], [13, 'ArrowDown'], [14, 'ArrowLeft'], [15, 'ArrowRight']];
const STICK = 0.6;
export const REPEAT_DELAY_MS = 400;
export const REPEAT_EVERY_MS = 150;

export type PadState = { held: Partial<Record<PadAction, number>> };

/** The pressed directions/buttons right now, from buttons and the left stick. */
export function pressed(buttons: readonly { pressed: boolean }[], axes: readonly number[]): Set<PadAction> {
  const out = new Set<PadAction>();
  for (const [index, action] of BUTTONS) if (buttons[index]?.pressed) out.add(action);
  const [x = 0, y = 0] = axes;
  if (x <= -STICK) out.add('ArrowLeft');
  if (x >= STICK) out.add('ArrowRight');
  if (y <= -STICK) out.add('ArrowUp');
  if (y >= STICK) out.add('ArrowDown');
  return out;
}

/**
 * Actions to fire for this frame: a new press fires once; a held direction repeats after REPEAT_DELAY_MS,
 * then every REPEAT_EVERY_MS (select/back never repeat). Mutates `state` to remember what is held.
 */
export function step(state: PadState, now: Set<PadAction>, nowMs: number): PadAction[] {
  const fire: PadAction[] = [];
  for (const action of now) {
    const since = state.held[action];
    if (since === undefined) {
      fire.push(action);
      state.held[action] = nowMs;
    } else if (action !== 'select' && action !== 'back' && nowMs - since >= REPEAT_DELAY_MS) {
      fire.push(action);
      state.held[action] = nowMs - REPEAT_DELAY_MS + REPEAT_EVERY_MS;
    }
  }
  for (const action of Object.keys(state.held) as PadAction[]) if (!now.has(action)) delete state.held[action];
  return fire;
}
