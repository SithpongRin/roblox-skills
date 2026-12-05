import data from './words.json';

export const FPS = 30;
export const PHRASES = data.phrases;
export const WORDS = data.words;
export const VOICE_END = data.total;
export const DURATION = Math.ceil((data.total + 4) * FPS);

/** Start time (s) of phrase i, plus an offset. */
export const at = (i: number, off = 0) => PHRASES[i].s + off;
