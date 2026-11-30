import { settings } from '../settings';
import { voice } from '../voice';
import { createSoundService } from './sound';

export type { SoundName } from './sound';

export const sound = createSoundService({
  levels: () => {
    const { soundsOn, effectsVolume, musicOn, musicVolume } = settings.get();
    return { effectsOn: soundsOn, effects: effectsVolume, musicOn, music: musicVolume };
  },
  createContext: () => new AudioContext(),
});

voice.subscribeSpeaking((speaking) => sound.duck(speaking));
