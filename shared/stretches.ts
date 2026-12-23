export interface Source { title: string; publisher: string; url: string }
export interface Stretch {
  id: string;
  name: string;
  summary: string;
  hold: string;
  repeat: string;
  need: string;
  steps: string[];
  feel: string;
  tips: string[];
  avoid: string;
  /** `start` is in seconds, for videos that show something else first. */
  video: { id: string; title: string; by: string; start?: number };
  sources: Source[];
}

const orthoKnee = { title: 'Knee Conditioning Program', publisher: 'OrthoInfo, American Academy of Orthopaedic Surgeons', url: 'https://www.orthoinfo.org/recovery/knee-conditioning-program' };
const orthoFoot = { title: 'Foot and Ankle Conditioning Program', publisher: 'OrthoInfo, American Academy of Orthopaedic Surgeons', url: 'https://www.orthoinfo.org/recovery/foot-and-ankle-conditioning-program/' };
const mayo = { title: 'A guide to basic stretches', publisher: 'Mayo Clinic', url: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848' };
const harvardBack = { title: 'Relieve low back pain with stretching', publisher: 'Harvard Health Publishing', url: 'https://www.harvardhealth.org/pain/relieve-low-back-pain-with-stretching' };
const urgentBack = ' Get urgent help for back pain with numbness around the groin, new leg weakness, or trouble controlling your bladder or bowels.';

export const stretches: Stretch[] = [
  {
    id: 'ear-to-shoulder', name: 'Ear-to-shoulder tilt',
    summary: 'Tilt your head sideways and let its weight lengthen the opposite side of your neck.',
    hold: '15 to 30 seconds', repeat: '2 to 4 times each side', need: 'A firm chair, or stand',
    steps: [
      'Sit or stand tall with your shoulders relaxed.',
      'Hold the chair seat or your thigh with the hand on the side you want to stretch, so that shoulder stays down.',
      'Tilt your head to the other side, bringing your ear toward your shoulder.',
      'Let the weight of your head do the work, and hold.',
      'Bring your head up slowly and change sides.',
    ],
    feel: 'Along the side of your neck, down to the top of the shoulder.',
    tips: ['Keep looking straight ahead. Turning your head shifts the stretch to a different muscle.', 'If you feel very little, reach the arm on the stretching side behind your back.', 'Bring your ear to your shoulder, not your shoulder to your ear.'],
    avoid: 'Do not pull hard on your head. Stop if you feel dizzy, or if pain or tingling runs down your arm.',
    video: { id: 'aMQzT5na3YI', title: 'Upper Trap Stretch', by: 'Cara Giusti, PT, DPT' },
    sources: [{ title: 'Upper trapezius stretch', publisher: 'ColumbiaDoctors', url: 'https://www.columbiadoctors.org/health-library/multimedia/upper-trapezius-stretch/' }],
  },
  {
    id: 'nose-to-armpit', name: 'Nose-to-armpit stretch',
    summary: 'Turn and drop your head toward one armpit to lengthen the back corner of the neck on the other side.',
    hold: '15 to 30 seconds', repeat: '2 to 4 times each side', need: 'A firm chair, or stand',
    steps: [
      'Sit or stand tall with your shoulders relaxed.',
      'Tilt your head away from the side you want to stretch.',
      'Look down toward the armpit on the side you tilted to.',
      'Let your head drop slightly forward so its weight draws the muscle long, and hold.',
      'Lift your head slowly and change sides.',
    ],
    feel: 'At the back corner of your neck, down toward the top of the shoulder blade.',
    tips: ['Sit on the hand of the side you are stretching to keep that shoulder down.', 'Move your nose a little left or right until you find the tightest line.', 'Breathe out as your head drops.'],
    avoid: 'Do not force your chin down with your hand. Stop if you feel dizzy, or if pain or tingling runs down your arm.',
    video: { id: '0_RO8NbdKBc', title: 'NUHS Physiotherapy - Levator Scapulae Stretch', by: 'National University Hospital, Singapore' },
    sources: [
      { title: 'Levator scapula stretch', publisher: 'ColumbiaDoctors', url: 'https://www.columbiadoctors.org/health-library/multimedia/levator-scapula-stretch/' },
      { title: 'Levator scapulae stretch', publisher: 'Human Kinetics', url: 'https://us.humankinetics.com/blogs/excerpt/levator-scapulae-stretch' },
    ],
  },
  {
    id: 'doorway-chest', name: 'Doorway chest stretch',
    summary: 'Rest your arms on a door frame and step through until your chest opens.',
    hold: 'About 15 seconds', repeat: '3 times', need: 'An open doorway',
    steps: [
      'Stand in an open doorway with your arms out to the sides and elbows bent to a right angle.',
      'Rest your palms and forearms on the frame.',
      'Step forward with one foot until you feel a stretch across your chest and shoulders.',
      'Keep your body upright and hold.',
      'Step back and relax before you repeat.',
    ],
    feel: 'Across the front of your chest and shoulders.',
    tips: ['Move your whole body forward together. Arching your lower back only looks like progress.', 'Try the elbows a little higher or lower to reach different parts of the chest.', 'If a doorway is too much, do one arm at a time against a wall corner.'],
    avoid: 'If this hurts the front of your shoulder, lower your elbows. Skip it if your shoulder has recently dislocated.',
    video: { id: 'Dmm8_S23I74', title: 'Doorway Pec and Shoulder Stretch with Dr. Raz', by: 'Center For Total Back Care' },
    sources: [
      { title: 'Doorway Pectoral Stretch (Flexibility)', publisher: 'UMass Memorial Health', url: 'https://www.ummhealth.org/health-library/doorway-pectoral-stretch-flexibility' },
      { title: 'Doorway stretch, pectoralis minor', publisher: 'ExRx.net', url: 'https://exrx.net/Stretches/PectoralisMinor/Doorway' },
    ],
  },
  {
    id: 'cross-body-arm', name: 'Cross-body arm stretch',
    summary: 'Draw one arm across your chest to lengthen the back of that shoulder.',
    hold: '30 seconds', repeat: '4 times each side', need: 'Nothing',
    steps: [
      'Stand or sit tall and relax your shoulders.',
      'Bring the arm you want to stretch across your chest.',
      'Hold it at the upper arm with your other hand and gently draw it closer.',
      'Stop when you feel a stretch at the back of the shoulder, and hold.',
      'Relax for 30 seconds before you repeat.',
    ],
    feel: 'At the back of your shoulder.',
    tips: ['Hold above the elbow, never on it.', 'Keep the shoulder low. If it creeps toward your ear, ease off.', 'Keep your chest facing forward so the shoulder moves, not your spine.'],
    avoid: 'Ease off if you feel a pinch at the front or top of the shoulder.',
    video: { id: 'veZWtNGOxhE', title: 'Cross-Body Stretch', by: 'BSR Physical Therapy' },
    sources: [{ title: 'Rotator Cuff and Shoulder Conditioning Program', publisher: 'OrthoInfo, American Academy of Orthopaedic Surgeons', url: 'https://www.orthoinfo.org/recovery/rotator-cuff-and-shoulder-conditioning-program' }],
  },
  {
    id: 'childs-pose-reach', name: "Child's pose with side reach",
    summary: 'Sit back on your heels with your arms long, then walk your hands to one side.',
    hold: '20 to 30 seconds', repeat: '2 to 3 times each side', need: 'A mat or carpet',
    steps: [
      'Kneel on all fours, then sit your hips back toward your heels.',
      'Slide your arms forward and lower your chest toward the floor.',
      'Walk both hands away from the side you want to stretch.',
      'Keep your hips where they are, breathe slowly, and hold.',
      'Walk your hands back to the centre and change sides.',
    ],
    feel: 'Down the side of your body you are reaching away from, from armpit to hip.',
    tips: ['Press the hips back as the hands reach. The two ends pulling apart make the stretch.', 'Put a folded towel behind or under your knees if they are sensitive.', 'If kneeling hurts, stand and rest your hands on a counter, then sit your hips back.'],
    avoid: 'Stop if you feel pinching at the top of the shoulder or pain in the knees.',
    video: { id: 'GRUbJjv8tBs', title: "Child's Pose Lat Stretch", by: 'DrivenFit' },
    sources: [
      { title: 'Lat stretches', publisher: 'Hinge Health', url: 'https://www.hingehealth.com/resources/articles/lat-stretches/' },
      { title: "Child's pose sideways reach", publisher: 'The Prehab Guys', url: 'https://library.theprehabguys.com/vimeo-video/childs-pose-sideways-reach/' },
    ],
  },
  {
    id: 'cobra', name: 'Cobra stretch',
    summary: 'Lie on your front and prop your chest up, so the front of your belly lengthens while your hips stay down.',
    hold: '15 to 30 seconds', repeat: '2 to 4 times', need: 'Floor space and a mat',
    steps: [
      'Lie on your front with your legs straight behind you.',
      'Rest on your forearms, with your elbows under your shoulders.',
      'Press down through your forearms and lift your chest, keeping your hips on the floor.',
      'Let your belly and lower back relax, and hold while you breathe.',
      'Lower your chest slowly and rest before you repeat.',
    ],
    feel: 'Down the front of your belly, from the lower ribs toward the pelvis.',
    tips: ['The video shows the stronger version, with hands under the shoulders and arms straight. Start on your forearms and work up to it.', 'If your hips lift off the floor, you have gone too high. Bend your elbows a little.', 'Let your arms do the lifting. Tightening your belly works against the stretch.'],
    avoid: 'Lower your chest if you feel this in your lower back, and stop if it still hurts. Skip it if you are pregnant, have a hernia or have had recent belly surgery. Ask a physiotherapist first if you have a disc problem.',
    video: { id: 'XVgd8aktKTE', title: 'Cobra Stretch - Moving through Cancer', by: 'Penn State Health' },
    sources: [
      { title: 'Cobra Stretch', publisher: 'American Council on Exercise', url: 'https://www.acefitness.org/resources/everyone/exercise-library/16/cobra/' },
      { title: 'Press-up', publisher: 'ColumbiaDoctors', url: 'https://www.columbiadoctors.org/health-library/multimedia/press/' },
      { title: 'Pressup Cobra Spine Stretch', publisher: 'The Stone Clinic', url: 'https://www.stoneclinic.com/node/331' },
      { title: 'How to perform the Cobra Pose', publisher: 'Physitrack', url: 'https://www.physitrack.com/en-gb/exercise-library/how-to-perform-the-cobra-pose-exercise' },
    ],
  },
  {
    id: 'standing-side-bend', name: 'Standing side bend',
    summary: 'Reach one arm overhead and lean away from it to lengthen that side of your waist.',
    hold: '20 to 30 seconds', repeat: '2 to 5 times each side', need: 'Nothing. A chair if you prefer to sit',
    steps: [
      'Stand tall with your feet hip-width apart.',
      'Raise the arm on the side you want to stretch, and rest your other hand on your waist or thigh.',
      'Lean slowly away from the raised arm, letting it reach over your head.',
      'Stop when you feel a gentle stretch along your side, and hold while you breathe.',
      'Come back up slowly and change sides.',
    ],
    feel: 'Along the side of your waist, from the lower ribs to the top of the hip, on the side of the raised arm.',
    tips: ['Bend straight to the side, not forward or back.', 'Keep your chest facing forward. Twisting takes the stretch away from your side.', 'The video holds a pole overhead with both arms, which is stronger. One arm and no pole is enough to start.', 'If balance is a problem, do it sitting on a chair with both feet flat.'],
    avoid: 'Do not bounce or drop into the bend. Stop if you feel a pinch in your lower back on the side you are leaning toward.' + urgentBack,
    video: { id: 'BJfBm7Hiys4', title: 'Standing side bend stretch', by: 'Dr Christopher Notley, chiropractor and athletic therapist' },
    sources: [
      { title: 'Standing Side Stretch', publisher: 'University of Illinois Extension', url: 'https://eat-move-save.extension.illinois.edu/move/exercise/standing-side-stretch' },
      { title: 'Back Exercises: Side Bend Stretch', publisher: "Hawai'i Pacific Health", url: 'https://livinghealthy.hawaiipacifichealth.org/orthopedics/management/back-exercises-side-bend-stretch' },
      { title: '8 oblique stretches for a healthy back, core, and more', publisher: 'Hinge Health', url: 'https://www.hingehealth.com/resources/articles/oblique-stretches-back/' },
      { title: 'How to do a standing side bend', publisher: 'Hinge Health', url: 'https://www.hingehealth.com/gb/en/resources/articles/side-bend/' },
      { title: 'How to perform the Quadratus Lumborum Stretch', publisher: 'Physitrack', url: 'https://www.physitrack.com/en-nz/exercise-library/how-to-perform-the-quadratus-lumborum-stretch-exercise' },
    ],
  },
  {
    id: 'knees-to-chest', name: 'Knees-to-chest stretch',
    summary: 'Lie on your back and hug your knees in, so your lower back rounds and lengthens.',
    hold: '15 to 30 seconds', repeat: '2 to 4 times', need: 'Floor space and a mat',
    steps: [
      'Lie on your back with your knees bent and your feet flat on the floor.',
      'Bring one knee toward your chest and hold it, then bring up the other.',
      'Hold behind your thighs or on the front of your shins, and draw both knees in gently.',
      'Keep your lower back on the floor and your shoulders relaxed, and hold while you breathe.',
      'Lower one foot at a time and rest before you repeat.',
    ],
    feel: 'Across your lower back, on both sides of the spine. You may also feel it in your buttocks.',
    tips: ['Hold behind your thighs if your knees are sensitive.', 'If both knees are too much, do one at a time and leave the other foot on the floor.', 'Put a small pillow under your head if your neck strains.'],
    avoid: 'Stop if pain gets worse or spreads down a leg. Ask a professional first if you have a disc problem, spinal stenosis or osteoporosis.' + urgentBack,
    video: { id: '5R7eWaNWO3U', title: 'Double Knee to Chest', by: 'Ask Doctor Jo, physical therapist' },
    sources: [
      { title: 'Double knee-to-chest stretch', publisher: 'ColumbiaDoctors', url: 'https://www.columbiadoctors.org/health-library/multimedia/double-knee-chest-stretch-1/' },
      { title: 'Spine Conditioning Program', publisher: 'OrthoInfo, American Academy of Orthopaedic Surgeons', url: 'https://www.orthoinfo.org/en/recovery/spine-conditioning-program/' },
      harvardBack,
    ],
  },
  {
    id: 'lying-knee-roll', name: 'Lying knee roll',
    summary: 'Lie on your back and let both knees drop to one side for a gentle twist through the lower back.',
    hold: '10 to 30 seconds', repeat: '2 to 5 times each side', need: 'Floor space and a mat, or a bed',
    steps: [
      'Lie on your back with your knees bent, feet flat and knees together.',
      'Rest your arms out to the sides.',
      'Let both knees drop slowly to one side, as far as is comfortable.',
      'Keep both shoulders down, turn your head the other way, and hold while you breathe.',
      'Bring your knees back to the middle and change sides.',
    ],
    feel: 'In your lower back and the outside of your hip, on the side your knees roll away from.',
    tips: ['Your knees do not need to reach the floor. Rest them on a pillow if they hang in the air.', 'If a shoulder lifts, bring your knees back up a little.', 'If holding feels stiff, roll slowly from side to side instead, pausing for a second or two each time.'],
    avoid: 'Stop if pain gets worse or spreads down a leg. Ask a professional first if you have a disc problem, spinal stenosis or osteoporosis.' + urgentBack,
    video: { id: 'mpNcYBBTkRg', title: 'Knee to chest and trunk rotation stretches', by: 'John Hakkila, physical therapist, Providence', start: 58 },
    sources: [
      { title: 'Lumbar Rotation', publisher: 'UMass Memorial Health', url: 'https://www.ummhealth.org/health-library/lumbar-rotation' },
      { title: 'Lower Trunk Rotation', publisher: 'The Prehab Guys', url: 'https://theprehabguys.com/vimeo-video/lower-trunk-rotation-2/' },
      { title: 'Trunk Rotations: A Gentle Lower Back Exercise', publisher: 'CURE', url: 'https://www.curetoday.com/view/trunk-rotations-a-gentle-mobility-exercise-for-your-lower-and-upper-spine' },
      harvardBack,
    ],
  },
  {
    id: 'kneeling-hip-flexor', name: 'Kneeling hip flexor stretch',
    summary: 'Kneel on one knee and glide forward to open the front of that hip.',
    hold: 'About 30 seconds', repeat: '2 to 3 times each side', need: 'A folded towel or cushion',
    steps: [
      'Kneel on the side you want to stretch, with a folded towel under that knee.',
      'Place your other foot flat in front of you, knee bent.',
      'Tuck your tailbone under and gently tighten your belly.',
      'Keep your back straight and shift forward until you feel the front of the hip open.',
      'Hold, then ease back and change sides.',
    ],
    feel: 'At the front of the hip and upper thigh of the kneeling leg.',
    tips: ['Tuck first, then move. With the tuck held, a very small shift is enough.', 'Squeeze the buttock of the kneeling leg to keep the pelvis in place.', 'Rest a hand on a chair if you wobble.'],
    avoid: 'Do not arch your lower back to go further. Use more padding, or skip this one, if kneeling hurts.',
    video: { id: 'F55tzqJggAY', title: 'Half Kneeling Hip Flexor Stretch', by: 'Cara Giusti, PT, DPT' },
    sources: [mayo],
  },
  {
    id: 'standing-quad', name: 'Standing quad stretch',
    summary: 'Stand on one leg and draw the other heel toward your buttock.',
    hold: '30 to 60 seconds', repeat: '2 to 3 times each side', need: 'A wall or chair for balance',
    steps: [
      'Hold a wall or the back of a chair for balance.',
      'Bend the knee of the leg you want to stretch and bring the heel toward your buttock.',
      'Hold that ankle and gently pull the heel closer.',
      'Keep your knees close together and your back straight, and hold.',
      'Lower the foot and change sides.',
    ],
    feel: 'Down the front of your thigh.',
    tips: ['Point the bent knee at the floor, not out to the side.', 'Tuck your tailbone slightly to reach the top of the thigh.', 'Loop a towel around the ankle if you cannot reach it.'],
    avoid: 'Do not arch or twist your back. Ease off if you feel pressure inside the knee.',
    video: { id: 'Td-9CSgSFhs', title: 'Standing Quadriceps Stretch', by: "Lurie Children's Hospital of Chicago" },
    sources: [orthoKnee, mayo],
  },
  {
    id: 'lying-hamstring', name: 'Lying hamstring stretch',
    summary: 'Lie on your back and raise one leg, straightening the knee until the back of the thigh lengthens.',
    hold: '30 to 60 seconds', repeat: '2 to 3 times each side', need: 'A towel or strap helps',
    steps: [
      'Lie on your back with both knees bent.',
      'Bring the knee of the leg you want to stretch toward your chest.',
      'Hold the back of that thigh with both hands, or loop a towel around it.',
      'Straighten the leg and gently draw it toward your head until you feel a stretch.',
      'Hold, then lower the leg and change sides.',
    ],
    feel: 'At the back of the thigh and behind the knee.',
    tips: ['A slightly bent knee is fine. The stretch should sit in the thigh, not behind the knee.', 'Keep your tailbone on the floor.', 'Relax your foot. Pulling the toes back tends to load the nerve instead of the muscle.'],
    avoid: 'Do not pull on the knee joint itself. Stop if you feel tingling or an electric pull down the leg.',
    video: { id: 'iUNc_M2VvIU', title: 'Supine Hamstring Stretch', by: 'Bronwyn Spira' },
    sources: [orthoKnee, mayo],
  },
  {
    id: 'figure-four', name: 'Lying figure-four stretch',
    summary: 'Lie on your back, cross one ankle over the other knee, and draw the legs in.',
    hold: '15 to 30 seconds', repeat: '2 to 4 times each side', need: 'A mat or carpet',
    steps: [
      'Lie on your back with both knees bent and feet flat.',
      'Rest the ankle of the side you want to stretch on the opposite knee.',
      'Hold the back of the opposite thigh with both hands.',
      'Gently draw that thigh toward your chest until you feel a stretch in the buttock.',
      'Hold, then lower your foot and change sides.',
    ],
    feel: 'Deep in the buttock of the crossed leg.',
    tips: ['Keep your head and shoulders on the floor. Use a towel behind the thigh if you cannot reach.', 'Crossing the leg may be enough on its own at first.', 'Keep your tailbone heavy so the hip moves, not the lower back.'],
    avoid: 'You should not feel this in the knee. Stop if pain or tingling runs down the back of your leg.',
    video: { id: '8BU2-sUSaH4', title: 'The Figure Four Stretch - Back of the Hip Stretch for the Piriformis', by: 'Christine Annie, PT' },
    sources: [
      { title: 'Piriformis Stretch', publisher: 'HealthLink BC', url: 'https://www.healthlinkbc.ca/healthwise/piriformis-stretch' },
      { title: 'Piriformis syndrome stretches and exercises', publisher: 'Cleveland Clinic', url: 'https://health.clevelandclinic.org/piriformis-syndrome-stretches-exercises' },
    ],
  },
  {
    id: 'butterfly', name: 'Butterfly stretch',
    summary: 'Sit with the soles of your feet together and let your knees fall open.',
    hold: '30 to 60 seconds', repeat: '2 to 3 times', need: 'A mat or carpet',
    steps: [
      'Sit on the floor and bring the soles of your feet together.',
      'Let your knees drop out to the sides.',
      'Slide your heels toward you as far as is comfortable.',
      'Sit tall, rest your hands on your knees, and let them sink with light pressure.',
      'Hold, then bring your knees up with your hands.',
    ],
    feel: 'Along the inside of both thighs, up toward the groin.',
    tips: ['Sit on a folded blanket if your back rounds.', 'For more, lean forward from the hips with a flat back.', 'Move your feet further away if your knees or hips feel pinched.'],
    avoid: 'Do not bounce your knees or force them down. Rest a fresh groin strain before stretching it.',
    video: { id: '4xweyzS7Rno', title: 'Seated Butterfly Stretch', by: 'Arthritis Foundation' },
    sources: [
      { title: 'Hip Adductor Stretch (Flexibility)', publisher: 'UMass Memorial Health', url: 'https://www.ummhealth.org/health-library/hip-adductor-stretch-flexibility' },
      { title: 'Static Butterfly Stretch', publisher: 'National Academy of Sports Medicine', url: 'https://www.nasm.org/resource-center/exercise-library/static-butterfly-stretch' },
    ],
  },
  {
    id: 'calf-straight-knee', name: 'Wall calf stretch, knee straight',
    summary: 'Lean toward a wall with one leg straight behind you and its heel down.',
    hold: '30 seconds', repeat: '4 times each side', need: 'A wall',
    steps: [
      'Face a wall and rest your hands on it.',
      'Step the leg you want to stretch behind you, knee straight and toes pointing forward.',
      'Bend your front knee slightly and keep both heels on the floor.',
      'Move your hips toward the wall until you feel the calf stretch, and hold.',
      'Relax for 30 seconds before you repeat.',
    ],
    feel: 'In the upper calf, down toward the heel.',
    tips: ['Point the back foot straight ahead. Turning it out lets the calf off the hook.', 'Step further back for more stretch, as long as the heel stays down.', 'Keep your back flat, not arched.'],
    avoid: 'Stop and get medical advice if one calf is swollen, warm and painful, because that can be a blood clot.',
    video: { id: 'osYF1clbyMs', title: 'Standing Calf Stretch - Straight and Bent Knee', by: 'Dr. Christy Lee' },
    sources: [orthoFoot, orthoKnee, mayo],
  },
  {
    id: 'calf-bent-knee', name: 'Wall calf stretch, knee bent',
    summary: 'The same wall stretch with the back knee bent, which moves the pull to the deeper, lower calf.',
    hold: '30 seconds', repeat: '4 times each side', need: 'A wall',
    steps: [
      'Face a wall and rest your hands on it.',
      'Step the leg you want to stretch a short way behind you, toes pointing forward.',
      'Bend both knees and keep both heels on the floor.',
      'Move your hips forward toward the wall until you feel a stretch low in the calf, and hold.',
      'Relax for 30 seconds before you repeat.',
    ],
    feel: 'Low in the calf, around the ankle and heel.',
    tips: ['Use a shorter step than for the straight-knee version.', 'Let the back knee travel over the middle toes.', 'This stretch feels milder than the straight-knee one, so do not chase a strong pull.'],
    avoid: 'Stop and get medical advice if one calf is swollen, warm and painful, because that can be a blood clot.',
    video: { id: 'waHJEivf-No', title: 'Wall Calf Stretch (Knee Bent)', by: 'FH5 PrehabLibrary' },
    sources: [orthoFoot],
  },
];
export const stretchById = new Map(stretches.map((s) => [s.id, s]));
