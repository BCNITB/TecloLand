import home01Fj from '../../src/data/lessons/es/home-01-fj.json' with { type: 'json' };
import home02Dk from '../../src/data/lessons/es/home-02-dk.json' with { type: 'json' };
import home03Sl from '../../src/data/lessons/es/home-03-sl.json' with { type: 'json' };
import home04Aene from '../../src/data/lessons/es/home-04-aene.json' with { type: 'json' };
import home05Words from '../../src/data/lessons/es/home-05-words.json' with { type: 'json' };
import home06Gh from '../../src/data/lessons/es/home-06-gh.json' with { type: 'json' };
import top07Ei from '../../src/data/lessons/es/top-07-ei.json' with { type: 'json' };
import top08Ru from '../../src/data/lessons/es/top-08-ru.json' with { type: 'json' };
import top09Wo from '../../src/data/lessons/es/top-09-wo.json' with { type: 'json' };
import top10Qp from '../../src/data/lessons/es/top-10-qp.json' with { type: 'json' };
import top11Ty from '../../src/data/lessons/es/top-11-ty.json' with { type: 'json' };
import top12Words from '../../src/data/lessons/es/top-12-words.json' with { type: 'json' };
import bottom13Vm from '../../src/data/lessons/es/bottom-13-vm.json' with { type: 'json' };
import bottom14Bn from '../../src/data/lessons/es/bottom-14-bn.json' with { type: 'json' };
import bottom15Cx from '../../src/data/lessons/es/bottom-15-cx.json' with { type: 'json' };
import bottom16Z from '../../src/data/lessons/es/bottom-16-z.json' with { type: 'json' };
import bottom17Words from '../../src/data/lessons/es/bottom-17-words.json' with { type: 'json' };
import numbers18123 from '../../src/data/lessons/es/numbers-18-123.json' with { type: 'json' };
import numbers19456 from '../../src/data/lessons/es/numbers-19-456.json' with { type: 'json' };
import numbers207890 from '../../src/data/lessons/es/numbers-20-7890.json' with { type: 'json' };
import caps21Capitals from '../../src/data/lessons/es/caps-21-capitals.json' with { type: 'json' };
import caps22Aei from '../../src/data/lessons/es/caps-22-aei.json' with { type: 'json' };
import caps23Ou from '../../src/data/lessons/es/caps-23-ou.json' with { type: 'json' };
import caps24Mix from '../../src/data/lessons/es/caps-24-mix.json' with { type: 'json' };
import words25Short from '../../src/data/lessons/es/words-25-short.json' with { type: 'json' };
import words26Medium from '../../src/data/lessons/es/words-26-medium.json' with { type: 'json' };
import words27Long from '../../src/data/lessons/es/words-27-long.json' with { type: 'json' };
import phrases28Short from '../../src/data/lessons/es/phrases-28-short.json' with { type: 'json' };
import phrases29Medium from '../../src/data/lessons/es/phrases-29-medium.json' with { type: 'json' };
import phrases30Long from '../../src/data/lessons/es/phrases-30-long.json' with { type: 'json' };

export type LessonJson = Pick<typeof home01Fj, 'id' | 'exercises'>;

/** Toda la ruta, en orden. */
// prettier-ignore
export const LESSONS: readonly LessonJson[] = [
  home01Fj, home02Dk, home03Sl, home04Aene, home05Words, home06Gh, top07Ei, top08Ru, 
  top09Wo, top10Qp, top11Ty, top12Words, bottom13Vm, bottom14Bn, bottom15Cx, bottom16Z, 
  bottom17Words, numbers18123, numbers19456, numbers207890, caps21Capitals, caps22Aei, 
  caps23Ou, caps24Mix, words25Short, words26Medium, words27Long, phrases28Short, phrases29Medium, 
  phrases30Long,
];
