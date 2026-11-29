import { settings } from '../settings';
import { createSoundService } from './sound';

export const sound = createSoundService({
  isOn: () => settings.get().soundsOn,
  createContext: () => new AudioContext(),
});
