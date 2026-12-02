export { chars, compare, type CompareOptions } from './compare';
export { measure, WORD_LENGTH } from './metrics';
export {
  createSpeedSession,
  timeLimitMs,
  TIME_LIMITS,
  type EndReason,
  type SpeedSession,
  type SpeedSessionOptions,
  type TimeLimit,
} from './session';
export { findSpeedText, parseSpeedTexts, pickSpeedText, speedTextsFor } from './texts';
export type * from './types';
