// What changes for women. Shown on every page it applies to, after the tips.
import type { Source } from './stretches';
export interface Note { points: string[]; sources: Source[] }

const nhsExercise = { title: 'Exercise in pregnancy', publisher: 'NHS', url: 'https://www.nhs.uk/pregnancy/keeping-well/exercise/' };
const nhsBack = { title: 'Back pain in pregnancy', publisher: 'NHS', url: 'https://www.nhs.uk/pregnancy/related-conditions/common-symptoms/back-pain/' };
const relaxin = { title: 'Relaxin', publisher: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/24305-relaxin' };
const ucla = { title: 'Breast anatomy', publisher: 'UCLA Health', url: 'https://www.uclahealth.org/radiology/breast-anatomy' };
const csp = { title: 'Breast health: is your bra right for you?', publisher: 'Chartered Society of Physiotherapy', url: 'https://acptr.csp.org.uk/system/files/csp-breast-health-bra-size.pdf' };
const busty = { title: 'Busty yoga', publisher: 'Leah Ingram, writing from her own experience', url: 'https://www.leahingram.com/busty-yoga-or-how-to-practice-with-big-boobs/' };
const surgery = { title: 'Exercises after breast cancer surgery', publisher: 'American Cancer Society', url: 'https://www.cancer.org/cancer/types/breast-cancer/treatment/surgery-for-breast-cancer/exercises-after-breast-cancer-surgery.html' };
const childsPose = { title: "Child's pose", publisher: 'Cleveland Clinic', url: 'https://health.clevelandclinic.org/childs-pose' };
const bras = { title: 'Bras and back pain: 4 myths debunked', publisher: 'Cleveland Clinic', url: 'https://health.clevelandclinic.org/bras-and-back-pain-4-myths-debunked-2/' };
const pelvic = { title: 'Pelvic floor muscles', publisher: 'Cleveland Clinic', url: 'https://my.clevelandclinic.org/health/body/22729-pelvic-floor-muscles' };
const webmd = { title: 'How to do cobra pose', publisher: 'WebMD', url: 'https://www.webmd.com/fitness-exercise/how-to-do-cobra-pose' };
const perineum = { title: 'Anatomy, Abdomen and Pelvis: Perineum', publisher: 'StatPearls, National Library of Medicine', url: 'https://www.ncbi.nlm.nih.gov/books/NBK538272/' };

const onBack = 'In later pregnancy, do not lie flat on your back for more than a few minutes. It can make you dizzy and is not good for the baby. Ask your midwife or physiotherapist for a version on your side or sitting up.';
const looser = 'Ligaments soften during pregnancy, so your joints can move further than usual. Stop at a gentle pull instead of using the extra range.';
const lying: Note = { points: [onBack, looser], sources: [nhsExercise, nhsBack, relaxin] };
const loose: Note = { points: [looser], sources: [nhsBack, relaxin] };

export const femaleStretch: Record<string, Note> = {
  'doorway-chest': {
    points: [
      'The muscle you are stretching lies under the breast. The breast itself is gland, fat and connective tissue, so look for the pull in your chest wall and the front of your shoulder.',
      'If the doorway is awkward, link your fingers behind you and stretch your arms out and back. That also opens the front of the chest.',
      'After breast surgery, start chest and arm stretches only when your care team says so.',
    ], sources: [ucla, csp, surgery],
  },
  'childs-pose-reach': { points: ['If your chest or belly presses into your thighs, take your knees wider so your body can drop between them.', looser], sources: [childsPose, busty, relaxin] },
  'cross-body-arm': { points: ['If your chest is in the way, rest your hand on the opposite shoulder and ease the elbow across from there.', 'After breast surgery, start arm stretches only when your care team says so.'], sources: [busty, surgery] },
  'upper-back-reach': { points: ['The weight of larger breasts can cause upper back and neck pain. Along with stretching, strengthening the muscles between your shoulder blades helps.'], sources: [bras] },
  cobra: { points: ['If lying flat is uncomfortable for your breasts, stay on your forearms. That version already lifts your chest off the floor.', 'Leave this one out while you are pregnant. A standing version uses a wall: palms on the wall, elbows by your sides, then press to open your chest.'], sources: [webmd] },
  'knees-to-chest': { points: ['If your chest or belly is in the way, let your knees open to the sides as you draw them in.', onBack, looser], sources: [nhsExercise, nhsBack, relaxin] },
  'lying-knee-roll': lying, 'lying-hamstring': lying, 'figure-four': lying,
  butterfly: loose, 'kneeling-hip-flexor': loose, 'side-sitting-thigh': loose,
};

const strap: Note = { points: ['A badly fitting bra strap can pull or press on this muscle. A pad under the strap spreads the weight over the shoulder.'], sources: [csp] };
export const femaleMuscle: Record<string, Note> = {
  'upper-trapezius': strap, 'middle-lower-trapezius': strap,
  'pelvic-floor': {
    points: [
      'In women the pelvic floor also supports the vagina and uterus.',
      'Women have two small muscles here, the compressor urethrae and the urethrovaginal sphincter, around the urethra and vagina. They are too small to show on this model.',
    ], sources: [pelvic, perineum],
  },
};

/** Everything that applies to one muscle page, without repeating a source. */
export function femaleNote(muscle: string, stretch?: string): Note | null {
  const all = [femaleMuscle[muscle], stretch ? femaleStretch[stretch] : undefined].filter((n): n is Note => Boolean(n));
  if (!all.length) return null;
  return { points: all.flatMap((n) => n.points), sources: [...new Map(all.flatMap((n) => n.sources).map((s) => [s.url, s])).values()] };
}
