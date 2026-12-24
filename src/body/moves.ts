// The animated stretches. Each is written for the body's right side; the left side is its mirror image.
// `step` is the line of the written instructions that a position belongs to.
import type { Arm, Leg, Pose, V3 } from './pose';
import { chair, doorway, frontWall, mat, sideWall, type Box } from './props';

export interface Frame { step: number; move: number; stay: number; pose: Pose }
export interface Move { /** `up` is how far the camera is raised, in radians. */ view: { azimuth: number; target: V3; distance: number; up?: number }; /** Both sides are stretched at once, so it is played once and not mirrored. */ both?: boolean; /** Muscles that show better from another angle. */ from?: Record<string, number>; things?: Box[]; frames: Frame[] }

const HIP = 0.86;
const relaxed = (s: 1 | -1): Arm => ({ hand: { rel: [0.045 * s, -0.51, 0.05] }, elbow: [0.35 * s, 0, -1], fingers: [0, -1, 0.12], palm: [-s, 0, 0.1], curl: 22 });
const planted = (s: 1 | -1, z = -0.035): Leg => ({ foot: { at: [0.074 * s, 0.066, z] }, knee: [0.08 * s, 0, 1], turn: [0, 0, 0] });
const stand: Pose = { root: [0, HIP - 0.004, -0.006], armL: relaxed(1), armR: relaxed(-1), legL: planted(1), legR: planted(-1) };

// Neck: head falls to the left while the right shoulder stays down.
const holdThigh: Arm = { ...relaxed(-1), hand: { rel: [-0.01, -0.525, 0.045] }, palm: [1, 0, -0.2] };
const tilt: Pose = { ...stand, neck: [0, 0, -36], armR: holdThigh };

// Side bend: right arm sweeps up and over, left hand rests on the waist.
const onWaist: Arm = { hand: { on: 'pelvis', off: [0.185, 0.12, 0.035] }, elbow: [1, 0, -0.45], fingers: [-0.55, -0.35, 0.75], palm: [-1, -0.1, -0.5], curl: 25 };
const reach = (rel: V3, fingers: V3): Arm => ({ hand: { rel }, elbow: [-1, 0.2, -0.35], fingers, palm: [0.9, -0.5, 0.1], curl: 10 });
const armOut: Pose = { ...stand, armR: { hand: { rel: [-0.5, 0.06, 0.03] }, elbow: [0, -0.4, -1], fingers: [-1, 0, 0], palm: [0, -1, 0.3], curl: 8 }, armL: onWaist };
const armUp: Pose = { ...stand, armR: reach([-0.05, 0.5, 0.0], [0.12, 1, 0]), armL: onWaist };
const bend: Pose = { ...armUp, root: [-0.035, HIP - 0.006, -0.006], lean: [0, 0, -3], spine: [0, 0, -36], neck: [0, 0, -8], armR: reach([0.34, 0.38, 0.01], [0.97, 0.2, 0]) };

// Standing quad: left hand on a wall, right heel to the buttock.
const onWall: Arm = { hand: { at: [0.5, 1.2, 0.13] }, elbow: [0.1, -1, -0.5], fingers: [0, 1, 0.15], palm: [1, 0, 0], curl: 0 };
const steady: Pose = { ...stand, armL: onWall };
const heelUp: Pose = { ...steady, legR: { bend: [4, 100], point: 25 }, armR: { hand: { rel: [-0.03, -0.46, -0.22] }, elbow: [-0.3, 0.1, -1], fingers: [0.1, -1, -0.35], palm: [0.9, 0, 0.3], curl: 20 } };
const grip = (reachIn: number): Arm => ({ hand: { on: 'toesR', by: [-0.03, reachIn, 0.03] }, elbow: [-0.5, 0.15, -1], fingers: [0.35, -0.85, -0.1], palm: [0.55, 0.1, -0.8], curl: 55 });
const caught: Pose = { ...steady, legR: { bend: [-8, 136], point: 34 }, armR: grip(0.07) };
const pulled: Pose = { ...steady, legR: { bend: [-13, 145], point: 38 }, armR: grip(0.07) };

// Wall calf stretch: right leg back and straight, hips travel toward the wall.
const palmOn = (s: 1 | -1): Arm => ({ hand: { at: [0.17 * s, 1.27, 0.46] }, elbow: [0.45 * s, -1, 0], fingers: [0, 1, 0.05], palm: [0, 0, 1], curl: 0 });
const atWall: Pose = { ...stand, armL: palmOn(1), armR: palmOn(-1) };
const stepBack: Pose = { ...atWall, root: [0, 0.805, -0.085], lean: [7, 0, 0], legL: planted(1, 0.1), legR: planted(-1, -0.375) };
const kneeSoft: Pose = { ...stepBack, root: [0, 0.795, -0.06], lean: [9, 0, 0] };
const hipsIn: Pose = { ...stepBack, root: [0, 0.772, -0.012], lean: [12, 0, 0], neck: [-6, 0, 0] };

// Lying hamstring stretch, head toward the back of the scene.
const floorArm = (s: 1 | -1): Arm => ({ hand: { rel: [0.1 * s, -0.045, 0.5] }, elbow: [s, 0.2, 0], fingers: [0.05 * s, -0.05, 1], palm: [0, -1, 0], curl: 10 });
const footDown = (s: 1 | -1): Leg => ({ foot: { at: [0.085 * s, 0.066, 0.5] }, knee: [0, 1, 0.2], turn: [0, 0, 0] });
const lying: Pose = { root: [0, 0.118, 0], lean: [-90, 0, 0], armL: floorArm(1), armR: floorArm(-1), legL: footDown(1), legR: footDown(-1) };
const behindThigh = (s: 1 | -1): Arm => ({ hand: { on: 'thighR', off: [0.075 * s, -0.24, -0.02] }, elbow: [s, -0.35, 0.1], fingers: [-0.55 * s, 0.15, 0.85], palm: [-0.8 * s, -0.1, -0.5], curl: 50 });
const kneeIn: Pose = { ...lying, legR: { bend: [108, 105], point: 20 } };
const held: Pose = { ...kneeIn, legR: { bend: [108, 95], point: 20 }, armL: behindThigh(1), armR: behindThigh(-1), neck: [6, 0, 0] };
const legUp: Pose = { ...held, legR: { bend: [101, 30], point: 22 } };
const drawn: Pose = { ...held, legR: { bend: [107, 17], point: 22 } };

// ---- Standing stretches ----
const f = (step: number, move: number, pose: Pose, stay = 0): Frame => ({ step, move, stay, pose });
/** Feet placed as if the whole person had turned on the spot, `yaw` degrees to the left. */
const turned = (yaw: number, x = 0, z = 0): Pick<Pose, 'legL' | 'legR'> => {
  const a = (yaw * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  const leg = (sx: number): Leg => ({ foot: { at: [x + sx * c - 0.03 * n, 0.066, z - sx * n - 0.03 * c] }, knee: [n, 0, c], turn: [0, yaw, 0] });
  return { legL: leg(0.074), legR: leg(-0.074) };
};

// Doorway chest: forearms stay on the frame while the body steps through.
const cactus = (s: 1 | -1, z: number, back: number): Arm => ({ hand: { at: [0.47 * s, 1.6, z] }, elbow: [s, -1.1, back], fingers: [0, 1, 0], palm: [0, 0, 1], curl: 4 });
const inDoor: Pose = { ...stand, root: [0, HIP - 0.004, -0.08], armL: cactus(1, -0.09, 0), armR: cactus(-1, -0.09, 0), legL: planted(1, -0.11), legR: planted(-1, -0.11) };
const onFrame: Pose = { ...inDoor, armL: cactus(1, -0.03, 0), armR: cactus(-1, -0.03, 0) };
const through: Pose = { ...onFrame, root: [0, HIP - 0.035, 0.07], lean: [3, 0, 0], armL: cactus(1, -0.03, -0.7), armR: cactus(-1, -0.03, -0.7), legR: planted(-1, 0.24) };

// Cross-body arm: the left hand draws the right upper arm in.
const acrossOut: Arm = { hand: { rel: [-0.05, -0.12, 0.5] }, elbow: [-0.5, -1, 0], fingers: [0, 0, 1], palm: [1, 0, 0], curl: 12 };
const across = (x: number, z: number): Arm => ({ hand: { rel: [x, 0.0, z] }, elbow: [-0.2, -1, 0.5], fingers: [1, 0, -0.1], palm: [0, -0.2, -1], curl: 12 });
const hook: Arm = { hand: { on: 'armR', off: [-0.075, -0.225, -0.075] }, elbow: [0.6, -1, 0.3], fingers: [-0.35, 1, 0], palm: [-0.2, 0, -1], curl: 35 };
const armAcross: Pose = { ...stand, armR: across(0.36, 0.33) };
const armHooked: Pose = { ...armAcross, armL: hook };
const armDrawn: Pose = { ...armHooked, armR: { ...across(0.43, 0.23), slide: 6 } };

// Wall calf stretch with both knees bent: a shorter step and a lower hip.
const shortStep: Pose = { ...atWall, root: [0, 0.835, -0.03], lean: [3, 0, 0], legL: planted(1, 0.1), legR: planted(-1, -0.19) };
const bothBent: Pose = { ...shortStep, root: [0, 0.775, -0.05], lean: [5, 0, 0] };
const kneesIn: Pose = { ...shortStep, root: [0, 0.735, 0.0], lean: [6, 0, 0], neck: [-4, 0, 0] };

// Behind the back: the left hand draws the right wrist across.
const swingBack = (s: 1 | -1): Arm => ({ hand: { rel: [0.14 * s, -0.42, -0.25] }, elbow: [s, 0, -0.6], fingers: [0, -1, -0.3], palm: [-s, 0, -0.3], curl: 15 });
const behind = (x: number): Arm => ({ hand: { on: 'spine1', off: [x, 0.0, -0.155] }, elbow: [-1, 0, -0.5], fingers: [1, -0.15, 0], palm: [0, 0, -1], curl: 20 });
const wristGrip = (x: number): Arm => ({ hand: { on: 'spine1', off: [x, 0.035, -0.2] }, elbow: [1, 0, -0.5], fingers: [-0.8, -0.35, 0.1], palm: [0, -0.3, 1], curl: 50 });
const backOne: Pose = { ...stand, armR: behind(-0.02) };
const backBoth: Pose = { ...backOne, armL: wristGrip(0.07) };
const backPull: Pose = { ...backBoth, armR: behind(0.06), armL: wristGrip(0.15), neck: [0, 0, -26] };

// Upper back reach: arms push forward and the shoulder blades slide apart.
const clasp = (s: 1 | -1, z: number, y: number, slide: number): Arm => ({ hand: { rel: [-0.115 * s, y, z] }, elbow: [s, -0.5, 0], fingers: [-0.45 * s, 0, 1], palm: [-1 * s, 0, -0.35], curl: 55, slide });
const clasped: Pose = { ...stand, armL: clasp(1, 0.46, -0.03, 0), armR: clasp(-1, 0.46, -0.03, 0) };
const chinDown: Pose = { ...clasped, neck: [34, 0, 0] };
const rounded: Pose = { ...chinDown, root: [0, HIP - 0.004, -0.03], spine: [26, 0, 0], neck: [40, 0, 0], armL: clasp(1, 0.51, -0.02, 14), armR: clasp(-1, 0.51, -0.02, 14) };

// Doorway rotation: the hand stays on the frame while the body turns away.
const jamb: Box[] = [{ at: [-0.115, 0.97, 0.31], size: [0.1, 1.94, 0.16], look: 'wall' }];
const palmOnJamb: Arm = { hand: { at: [-0.2, 1.1, 0.215] }, elbow: [-0.1, -0.7, -1], fingers: [0, 0.1, 1], palm: [1, 0, 0], curl: 0 };
const elbowBent: Pose = { ...stand, armR: { ...palmOnJamb, hand: { at: [-0.235, 1.1, 0.2] } } };
const onJamb: Pose = { ...stand, armR: palmOnJamb };
const elbowHeld: Pose = { ...onJamb, armL: { hand: { on: 'armR', off: [0.09, -0.225, 0.075] }, elbow: [0.6, -1, 0.1], fingers: [-1, 0.1, 0], palm: [0, 0, -1], curl: 40 } };
const turnedAway: Pose = { ...elbowHeld, root: [0.0, HIP - 0.004, -0.09], lean: [0, 34, 0], ...turned(34, 0.0, -0.085) };

// Biceps at the wall: the hand stays low and behind while the chest turns away.
const lowPalm: Arm = { hand: { at: [-0.525, 1.06, -0.17] }, elbow: [0, -0.4, -1], fingers: [0.05, -0.35, -1], palm: [-1, 0, 0], curl: 0 };
const besideWall: Pose = { ...stand, root: [-0.05, HIP - 0.004, -0.006], legL: { ...planted(1), foot: { at: [0.024, 0.066, -0.035] } } as Leg, legR: { ...planted(-1), foot: { at: [-0.124, 0.066, -0.035] } } as Leg };
const palmLow: Pose = { ...besideWall, armR: lowPalm };
const straight: Pose = { ...palmLow, root: [-0.02, HIP - 0.004, 0.01] };
const chestAway: Pose = { ...palmLow, root: [-0.06, HIP - 0.004, -0.03], lean: [0, 32, 0], spine: [0, 12, 0], ...turned(32, -0.06, -0.025) };

// Overhead triceps: the left hand draws the right elbow back and in.
const overhead: Arm = { hand: { rel: [-0.02, 0.5, 0.06] }, elbow: [-1, 0, 0.4], fingers: [0.1, 1, 0], palm: [0.6, 0, 0.8], curl: 10 };
const behindNeck = (x: number, y: number, pole: V3): Arm => ({ hand: { rel: [x, y, -0.12] }, elbow: pole, fingers: [0.25, -1, 0], palm: [0, 0, 1], curl: 10 });
const elbowUp: Pose = { ...stand, armR: behindNeck(0.09, 0.1, [-0.5, 1, 0.1]) };
const holdElbow = (x: number): Arm => ({ hand: { on: 'forearmR', by: [0.085, 0.0, -0.035] }, elbow: [1, 0.6, -0.2], fingers: [-1, 0.1, 0.1], palm: [0, -0.4, 1], curl: x });
const leftOut: Arm = { hand: { rel: [0.38, 0.28, 0.08] }, elbow: [0.4, -1, -0.2], fingers: [0.2, 1, 0], palm: [-1, 0, 0.3], curl: 15 };
const reaching: Pose = { ...elbowUp, armL: leftOut };
const elbowTaken: Pose = { ...elbowUp, armL: holdElbow(40) };
const elbowIn: Pose = { ...elbowTaken, armR: behindNeck(0.13, 0.08, [-0.15, 1, -0.25]) };

// ---- Neck and chair stretches ----
// Nose to armpit: tilt left, then look down to the left.
const tiltedLeft: Pose = { ...stand, neck: [0, 0, -24] };
const noseDown: Pose = { ...stand, neck: [26, 30, -16] };
const noseHang: Pose = { ...stand, neck: [36, 32, -16] };

const seatedLeg = (s: 1 | -1): Leg => ({ foot: { at: [0.09 * s, 0.066, 0.27] }, knee: [0, 1, 0.6], turn: [0, 4 * s, 0] });
const onLap = (s: 1 | -1): Arm => ({ hand: { on: `thigh${s === 1 ? 'L' : 'R'}`, off: [0.015 * s, -0.25, 0.085] }, elbow: [s, -0.2, -0.8], fingers: [-0.15 * s, -0.08, 1], palm: [0, -1, 0], curl: 12 });
const seated: Pose = { root: [0, 0.47, -0.12], armL: onLap(1), armR: onLap(-1), legL: seatedLeg(1), legR: seatedLeg(-1) };

const collarHand: Pose = { ...seated, armL: { hand: { on: 'chest', off: [0.03, -0.045, 0.205] }, elbow: [0.8, -1, 0.2], fingers: [-1, 0.3, -0.1], palm: [0, 0, -1], curl: 6 } };
const tiltAway: Pose = { ...collarHand, neck: [0, 0, -26] };
const lookUp: Pose = { ...collarHand, neck: [-26, -14, -24] };

const tucked: Pose = { ...seated, neck: [-26, 0, 0], nod: [27, 0, 0] };
const headHands: Pose = { ...tucked, armR: { hand: { on: 'head', off: [-0.06, 0.035, -0.07] }, elbow: [-1, 0.2, 0.1], fingers: [0.4, 0.85, 0.35], palm: [0.4, -0.5, 0.75], curl: 30 }, armL: { hand: { on: 'head', off: [0.055, -0.1, 0.13] }, elbow: [0.7, -1, 0.2], fingers: [-0.5, 0.85, -0.05], palm: [-0.3, 0, -1], curl: 35 } };
const nodded: Pose = { ...headHands, neck: [-16, 0, 0], nod: [38, 0, 0] };

const overBack: Arm = { hand: { at: [-0.36, 0.72, -0.12] }, elbow: [-0.7, 1, 0], fingers: [0.1, -1, 0], palm: [1, 0, 0], curl: 30 };
const armAhead: Pose = { ...seated, armR: { hand: { rel: [-0.12, -0.08, 0.42] }, elbow: [-0.6, -1, 0], fingers: [-0.2, 0, 1], palm: [0, -1, 0], curl: 10 } };
const armAside: Pose = { ...seated, armR: { hand: { rel: [-0.4, 0.05, 0.1] }, elbow: [-0.3, -0.6, -1], fingers: [-1, 0, 0], palm: [0, -1, 0], curl: 10 } };
const armOver: Pose = { ...seated, armR: overBack };
const bladeBack: Pose = { ...armOver, armR: { ...overBack, slide: -10 }, spine: [-4, 0, 0] };
const chestTurned: Pose = { ...bladeBack, armL: { ...onLap(1), hand: { on: 'thighL', off: [0.0, -0.17, 0.085] } }, spine: [-4, 38, 0], neck: [0, 12, 0] };

// ---- Floor stretches ----
// Figure four: right ankle on the left thigh, both hands draw that thigh in.
const ankleOver = (): Leg => ({ foot: { on: 'thighL', off: [-0.02, -0.35, 0.085] }, knee: [-1, 0.25, 0.1], point: -8 });
const crossed: Pose = { ...lying, legR: ankleOver() };
const gripThigh = (s: 1 | -1, k: 'L' | 'R'): Arm => ({ ...behindThigh(s), hand: { on: `thigh${k}`, off: [0.075 * s, -0.2, -0.02] } });
const thighHeld: Pose = { ...crossed, legL: { bend: [90, 92], point: 10 }, armL: gripThigh(1, 'L'), armR: gripThigh(-1, 'L'), neck: [8, 0, 0] };
const thighIn: Pose = { ...thighHeld, legL: { bend: [104, 96], point: 10 }, neck: [4, 0, 0] };

// Butterfly.
const solesIn = (s: 1 | -1, z: number, up: number, flat = 78): Leg => ({ foot: { at: [0.06 * s, 0.055, z] }, knee: [s, up, 0.15], turn: [0, 6 * s, -flat * s] });
const handBeside = (s: 1 | -1): Arm => ({ hand: { rel: [0.07 * s, -0.5, -0.1] }, elbow: [0.3 * s, 0, -1], fingers: [0.4 * s, -0.25, 1], palm: [0, -1, 0], curl: 8 });
const sit: Pose = { root: [0, 0.105, -0.16], armL: handBeside(1), armR: handBeside(-1), legL: solesIn(1, 0.27, 1.5, 50), legR: solesIn(-1, 0.27, 1.5, 50) };
const opened: Pose = { ...sit, legL: solesIn(1, 0.27, 0.45), legR: solesIn(-1, 0.27, 0.45) };
const heelsIn: Pose = { ...sit, legL: solesIn(1, 0.17, 0.4), legR: solesIn(-1, 0.17, 0.4) };
const onKnee = (s: 1 | -1): Arm => ({ hand: { on: `thigh${s === 1 ? 'L' : 'R'}`, off: [-0.075 * s, -0.33, 0] }, elbow: [s, 0.1, -0.7], fingers: [0.55 * s, -0.2, 0.8], palm: [0, -1, 0], curl: 20 });
const kneesDown: Pose = { ...sit, armL: onKnee(1), armR: onKnee(-1), legL: solesIn(1, 0.17, 0.12), legR: solesIn(-1, 0.17, 0.12) };
const kneesUp: Pose = { ...sit, armL: onKnee(1), armR: onKnee(-1), legL: solesIn(1, 0.2, 1.2, 55), legR: solesIn(-1, 0.2, 1.2, 55) };

// Child's pose: hips go back to the heels, then both hands walk to the left.
const kneel = (s: 1 | -1, out = 0.12, down = -1): Leg => ({ foot: { at: [0.075 * s, 0.05, -0.38] }, knee: [out * s, down, 1], turn: [166, 0, 0] });
const palmDown = (x: number, z: number, elbow: V3): Arm => ({ hand: { at: [x, 0.045, z] }, elbow, fingers: [0, -0.12, 1], palm: [0, -1, 0], curl: 0 });
const allFours: Pose = { root: [0, 0.46, 0], lean: [80, 0, 0], neck: [-14, 0, 0], armL: palmDown(0.18, 0.54, [0.4, 0, -1]), armR: palmDown(-0.18, 0.54, [-0.4, 0, -1]), legL: kneel(1), legR: kneel(-1) };
const hipsBack: Pose = { ...allFours, root: [0, 0.25, -0.33], lean: [78, 0, 0], spine: [16, 0, 0], neck: [-6, 0, 0], legL: kneel(1, 0.5, -0.2), legR: kneel(-1, 0.5, -0.2) };
const chestLow: Pose = { ...hipsBack, armL: palmDown(0.17, 0.66, [1, 0.6, 0]), armR: palmDown(-0.17, 0.66, [-1, 0.6, 0]), lean: [84, 0, 0] };
const walked: Pose = { ...chestLow, spine: [16, 0, -30], armL: palmDown(0.5, 0.55, [1, 0.6, 0]), armR: palmDown(0.17, 0.72, [-1, 0.6, 0]) };

// Kneeling hip flexor: right knee down, left foot in front.
const frontFoot: Leg = { foot: { at: [0.09, 0.066, 0.4] }, knee: [0.05, 1, 0.6], turn: [0, 0, 0] };
const kneelTall: Pose = { ...stand, root: [0, 0.47, 0], legL: kneel(1), legR: kneel(-1), armL: relaxed(1), armR: relaxed(-1) };
const lunge: Pose = { ...kneelTall, legL: frontFoot, armL: onWaist, armR: { ...onWaist, hand: { on: 'pelvis', off: [-0.185, 0.12, 0.035] }, elbow: [-1, 0, -0.45], fingers: [0.55, -0.35, 0.75], palm: [1, -0.1, -0.5] } };
const stepping: Pose = { ...lunge, root: [0, 0.48, 0], legL: { foot: { at: [0.11, 0.25, 0.0] }, knee: [0.1, 0.5, 1], turn: [20, 0, 0] } };
const tuckedHip: Pose = { ...lunge, lean: [-9, 0, 0], spine: [8, 0, 0] };
const hipOpen: Pose = { ...tuckedHip, root: [0, 0.445, 0.13] };

// Cobra.
const longLeg = (s: 1 | -1): Leg => ({ foot: { at: [0.085 * s, 0.05, -0.885] }, knee: [0.1 * s, -1, 0], turn: [168, 0, 0] });
const handsByHead = (s: 1 | -1): Arm => ({ hand: { at: [0.21 * s, 0.045, 0.56] }, elbow: [s, 0, -0.5], fingers: [0, -0.1, 1], palm: [0, -1, 0], curl: 4 });
const prone: Pose = { root: [0, 0.115, -0.1], lean: [90, 0, 0], neck: [-8, 0, 0], armL: handsByHead(1), armR: handsByHead(-1), legL: longLeg(1), legR: longLeg(-1) };
const forearms = (s: 1 | -1): Arm => ({ hand: { at: [0.17 * s, 0.045, 0.6] }, elbow: [0.25 * s, -1, -0.35], fingers: [0, -0.1, 1], palm: [0, -1, 0], curl: 4 });
const sphinx: Pose = { ...prone, spine: [-44, 0, 0], neck: [-14, 0, 0], armL: forearms(1), armR: forearms(-1) };
const chestUp: Pose = { ...sphinx, spine: [-58, 0, 0], neck: [-12, 0, 0] };

// Knees to chest.
const holdUnder = (s: 1 | -1): Arm => ({ ...behindThigh(s), hand: { on: `thigh${s === 1 ? 'L' : 'R'}`, off: [0.045 * s, -0.25, -0.05] } });
const oneIn: Pose = { ...lying, legR: { bend: [104, 118], point: 20 }, armR: holdUnder(-1) };
const bothIn: Pose = { ...oneIn, legL: { bend: [104, 118], point: 20 }, armL: holdUnder(1) };
const drawnIn: Pose = { ...bothIn, lean: [-96, 0, 0], legL: { bend: [128, 128], point: 20 }, legR: { bend: [128, 128], point: 20 } };

// Lying knee roll: knees go left, the head turns right, the shoulders stay down.
const armWide = (s: 1 | -1): Arm => ({ hand: { rel: [0.5 * s, -0.055, 0.06] }, elbow: [0, 0, 1], fingers: [s, 0, 0.1], palm: [0, 1, 0], curl: 15 });
const crook: Pose = { ...lying, legL: { bend: [44, 103], point: 34 }, legR: { bend: [44, 103], point: 34 } };
const wideArms: Pose = { ...crook, armL: armWide(1), armR: armWide(-1) };
const armLift = (s: 1 | -1): Arm => ({ hand: { rel: [0.32 * s, 0.14, 0.34] }, elbow: [s, 0, 0], fingers: [0.7 * s, 0.1, 0.7], palm: [0, 0, 1], curl: 15 });
const armsLifted: Pose = { ...crook, armL: armLift(1), armR: armLift(-1) };
const rolled: Pose = { ...wideArms, root: [0.0, 0.15, 0], lean: [-90, 58, 0], spine: [0, -58, 0], legL: { bend: [58, 100], point: 20 }, legR: { bend: [52, 100], point: 20 } };
const headAway: Pose = { ...rolled, neck: [0, -48, 0] };

// Side-sitting thigh: right knee in and foot out behind, left leg folded in front, then lean back.
const propped = (s: 1 | -1): Arm => ({ hand: { at: [0.21 * s, 0.06, -0.31] }, elbow: [0.3 * s, 0, -1], fingers: [0.6 * s, -0.1, -0.5], palm: [0, -1, 0], curl: 4 });
const sitBent: Pose = { root: [0, 0.11, 0.02], lean: [-26, 0, 0], neck: [16, 0, 0], armL: propped(1), armR: propped(-1), legL: { foot: { at: [0.1, 0.066, 0.46] }, knee: [0.05, 1, 0], turn: [0, 0, 0] }, legR: { foot: { at: [-0.1, 0.066, 0.46] }, knee: [-0.05, 1, 0], turn: [0, 0, 0] } };
const kneeDropped: Pose = { ...sitBent, legR: { foot: { at: [-0.31, 0.06, 0.05] }, knee: [0.25, 0.05, 1], point: 25 } };
const bothFolded: Pose = { ...kneeDropped, legL: { foot: { at: [-0.02, 0.06, 0.33] }, knee: [1, 0.12, 0.2], point: 15 } };
const onRightThigh: Arm = { hand: { on: 'thighR', by: [-0.05, 0.11, 0.07] }, elbow: [-1, 0.1, -0.6], fingers: [0.1, -0.1, 1], palm: [0, -1, 0], curl: 15 };
const leanedBack: Pose = { ...bothFolded, lean: [-30, 0, -14], neck: [14, 0, 6], armL: { ...propped(1), hand: { at: [0.36, 0.06, -0.36] } }, armR: onRightThigh };
const thighOpen: Pose = { ...leanedBack, root: [0, 0.12, 0.05], lean: [-36, 0, -15] };

export const moves: Record<string, Move> = {
  'ear-to-shoulder': {
    view: { azimuth: 0.25, target: [0, 1.4, 0], distance: 1.75 }, from: { 'upper-trapezius': 2.75 },
    frames: [{ step: 0, move: 0, stay: 1.4, pose: stand }, { step: 1, move: 1, stay: 1.2, pose: { ...stand, armR: holdThigh } }, { step: 2, move: 2.6, stay: 0.4, pose: tilt }, { step: 3, move: 0.3, stay: 6, pose: tilt }, { step: 4, move: 2.2, stay: 0.8, pose: stand }],
  },
  'standing-side-bend': {
    view: { azimuth: 0.2, target: [0, 1.0, 0], distance: 4.1 }, from: { 'quadratus-lumborum': 2.95 },
    frames: [{ step: 0, move: 0, stay: 1.2, pose: stand }, { step: 1, move: 1.4, stay: 0, pose: armOut }, { step: 1, move: 1.4, stay: 0.8, pose: armUp }, { step: 2, move: 2.8, stay: 0.4, pose: bend }, { step: 3, move: 0.3, stay: 6, pose: bend }, { step: 4, move: 2.4, stay: 0.2, pose: armUp }, { step: 4, move: 1.2, stay: 0, pose: armOut }, { step: 4, move: 1.2, stay: 0.6, pose: stand }],
  },
  'standing-quad': {
    view: { azimuth: -0.7, target: [0, 0.88, -0.05], distance: 3.9 }, things: sideWall(0.53),
    frames: [{ step: 0, move: 1, stay: 1.4, pose: steady }, { step: 1, move: 1.6, stay: 0.2, pose: heelUp }, { step: 2, move: 1.4, stay: 0.5, pose: caught }, { step: 2, move: 1.2, stay: 0.4, pose: pulled }, { step: 3, move: 0.3, stay: 6, pose: pulled }, { step: 4, move: 1.2, stay: 0, pose: heelUp }, { step: 4, move: 1.3, stay: 0.8, pose: steady }],
  },
  'calf-straight-knee': {
    view: { azimuth: -1.95, target: [0, 0.82, 0.0], distance: 3.8 }, things: frontWall(0.485),
    frames: [{ step: 0, move: 0.8, stay: 1.4, pose: atWall }, { step: 1, move: 1.8, stay: 0.8, pose: stepBack }, { step: 2, move: 1, stay: 0.8, pose: kneeSoft }, { step: 3, move: 1.8, stay: 6, pose: hipsIn }, { step: 4, move: 1.6, stay: 0, pose: stepBack }, { step: 4, move: 1.4, stay: 0.8, pose: atWall }],
  },
  'lying-hamstring': {
    view: { azimuth: -1.15, target: [0, 0.42, -0.1], distance: 3.8 }, things: mat,
    frames: [{ step: 0, move: 0.8, stay: 1.4, pose: lying }, { step: 1, move: 1.8, stay: 0.5, pose: kneeIn }, { step: 2, move: 1.4, stay: 0.8, pose: held }, { step: 3, move: 2, stay: 0.3, pose: legUp }, { step: 3, move: 1.6, stay: 0.4, pose: drawn }, { step: 4, move: 0.3, stay: 6, pose: drawn }, { step: 4, move: 1.8, stay: 0, pose: held }, { step: 4, move: 1.8, stay: 0.8, pose: lying }],
  },
  'doorway-chest': {
    both: true, view: { azimuth: 0.45, target: [0, 1.0, 0], distance: 4.1 }, things: doorway(0.42, 0.08),
    frames: [f(0, 1.4, inDoor), f(1, 1.2, onFrame), f(2, 2.2, through), f(3, 0.3, through, 6), f(4, 2, onFrame), f(4, 1.4, stand)],
  },
  'cross-body-arm': {
    view: { azimuth: 0.3, target: [0, 1.25, 0], distance: 2.3 }, from: { 'deltoid-rear': -2.3, infraspinatus: -2.6, 'teres-minor': -2.6 },
    frames: [f(0, 0, stand), f(1, 1.2, { ...stand, armR: acrossOut }), f(1, 1.2, armAcross), f(2, 1.4, armHooked), f(2, 1.4, armDrawn), f(3, 0.3, armDrawn, 6), f(4, 1.4, { ...stand, armR: acrossOut }), f(4, 1.4, stand)],
  },
  'calf-bent-knee': {
    view: { azimuth: -1.95, target: [0, 0.82, 0], distance: 3.8 }, things: frontWall(0.485),
    frames: [f(0, 0.8, atWall), f(1, 1.6, shortStep), f(2, 1.4, bothBent), f(3, 1.8, kneesIn, 6), f(4, 1.4, shortStep), f(4, 1.4, atWall)],
  },
  'behind-back-pull': {
    view: { azimuth: 2.75, target: [0, 1.2, 0], distance: 2.5 }, from: { coracobrachialis: -0.5 },
    frames: [f(0, 0, stand), f(1, 0.9, { ...stand, armR: swingBack(-1) }), f(1, 1.1, backOne), f(2, 0.9, { ...backOne, armL: swingBack(1) }), f(2, 1.1, backBoth), f(3, 1.8, backPull), f(4, 0.3, backPull, 6), f(4, 1.4, { ...stand, armL: swingBack(1), armR: swingBack(-1) }), f(4, 1.2, stand)],
  },
  'upper-back-reach': {
    both: true, view: { azimuth: 2.4, target: [0, 1.2, 0.05], distance: 2.8 },
    frames: [f(0, 0, stand), f(1, 2, clasped), f(2, 1.2, chinDown), f(3, 1.8, rounded), f(4, 0.3, rounded, 6), f(4, 1.6, clasped), f(4, 1.6, stand)],
  },
  'doorway-rotation': {
    view: { azimuth: 0.6, target: [0, 1.12, 0.05], distance: 2.7 }, things: jamb,
    frames: [f(0, 1.2, elbowBent), f(1, 0.6, onJamb), f(2, 1.2, elbowHeld), f(3, 2.6, turnedAway, 6), f(4, 2.2, elbowHeld), f(4, 1.4, stand)],
  },
  'biceps-wall': {
    view: { azimuth: 0.1, target: [0, 1.0, 0], distance: 4.0 }, things: sideWall(-0.555, -0.2),
    frames: [f(0, 0, besideWall), f(1, 1.6, palmLow), f(2, 1, straight), f(3, 2.4, chestAway, 6), f(4, 2, palmLow), f(4, 1.4, besideWall)],
  },
  'overhead-triceps': {
    view: { azimuth: -0.35, target: [0, 1.4, 0], distance: 2.8 },
    frames: [f(0, 0, stand), f(1, 1.2, armOut), f(1, 1.2, { ...stand, armR: overhead }), f(1, 1.2, elbowUp), f(2, 1.2, reaching), f(2, 1.2, elbowTaken), f(3, 1.6, elbowIn, 6), f(4, 1.1, reaching), f(4, 1.1, elbowUp), f(4, 1, { ...stand, armR: overhead }), f(4, 1, armOut), f(4, 1.2, stand)],
  },
  'nose-to-armpit': {
    view: { azimuth: 2.6, target: [0, 1.4, 0], distance: 1.75 },
    frames: [f(0, 0, stand), f(1, 1.8, tiltedLeft), f(2, 1.8, noseDown), f(3, 1.4, noseHang, 6), f(4, 2.2, stand)],
  },
  'look-up-tilt': {
    view: { azimuth: -0.25, target: [0, 1.0, 0], distance: 1.9 }, things: chair('behind'),
    frames: [f(0, 0, seated), f(1, 1.4, collarHand), f(2, 1.8, tiltAway), f(3, 2, lookUp, 6), f(4, 1.4, tiltAway), f(4, 1.6, seated)],
  },
  'chin-tuck-nod': {
    both: true, view: { azimuth: 2.2, target: [0, 1.05, 0], distance: 2.0 }, things: chair('behind'),
    frames: [f(0, 0, seated), f(1, 1.4, tucked), f(2, 1.8, headHands), f(3, 1.6, nodded), f(4, 0.3, nodded, 6), f(4, 1.8, seated)],
  },
  'chair-turn': {
    view: { azimuth: -0.75, target: [0, 0.75, 0], distance: 3 }, things: chair('beside'),
    frames: [f(0, 0, seated), f(1, 0.8, armAhead), f(1, 0.8, armAside), f(1, 1.2, armOver), f(2, 1.2, bladeBack), f(3, 2.2, chestTurned, 6), f(4, 2, armOver), f(4, 1, armAside), f(4, 0.8, armAhead), f(4, 0.9, seated)],
  },
  'figure-four': {
    view: { azimuth: -0.75, target: [0, 0.32, -0.1], distance: 3.9, up: 0.2 }, things: mat,
    frames: [f(0, 0.8, lying), f(1, 1.8, crossed), f(2, 1.8, thighHeld), f(3, 1.8, thighIn), f(4, 0.3, thighIn, 6), f(4, 1.8, crossed), f(4, 1.6, lying)],
  },
  butterfly: {
    both: true, view: { azimuth: 0.35, target: [0, 0.35, 0], distance: 3.0, up: 0.4 }, things: mat,
    frames: [f(0, 1.2, sit), f(1, 1.6, opened), f(2, 1.4, heelsIn), f(3, 1.6, kneesDown), f(4, 0.3, kneesDown, 6), f(4, 1.8, kneesUp)],
  },
  'childs-pose-reach': {
    view: { azimuth: -2.2, target: [0, 0.2, 0.05], distance: 3.3, up: 0.55 }, things: mat,
    frames: [f(0, 1.6, allFours, 0.8), f(0, 2, hipsBack), f(1, 1.6, chestLow), f(2, 2, walked), f(3, 0.3, walked, 6), f(4, 2, chestLow)],
  },
  'kneeling-hip-flexor': {
    view: { azimuth: -1.1, target: [0, 0.6, 0], distance: 3.5 }, things: mat,
    frames: [f(0, 0, kneelTall), f(1, 0.9, stepping), f(1, 0.9, lunge), f(2, 1.2, tuckedHip), f(3, 2, hipOpen), f(4, 0.3, hipOpen, 6), f(4, 1.4, lunge), f(4, 0.9, stepping), f(4, 0.9, kneelTall)],
  },
  cobra: {
    both: true, view: { azimuth: -0.75, target: [0, 0.22, 0.1], distance: 3.9, up: 0.06 }, things: mat,
    frames: [f(0, 0, prone), f(1, 2, sphinx), f(2, 1.6, chestUp), f(3, 0.3, chestUp, 6), f(4, 2.4, prone)],
  },
  'knees-to-chest': {
    both: true, view: { azimuth: -1.45, target: [0, 0.28, -0.1], distance: 4.0 }, things: mat,
    frames: [f(0, 0.8, lying), f(1, 1.6, oneIn, 0.6), f(1, 1.6, bothIn), f(2, 1.6, drawnIn), f(3, 0.3, drawnIn, 6), f(4, 1.6, { ...oneIn, armL: floorArm(1) }), f(4, 1.6, lying)],
  },
  'lying-knee-roll': {
    view: { azimuth: -1.2, target: [0, 0.2, -0.1], distance: 3.9, up: 0.35 }, things: mat,
    frames: [f(0, 0, crook), f(1, 1, armsLifted), f(1, 1, wideArms), f(2, 2.6, rolled), f(3, 1.4, headAway, 6), f(4, 2.6, wideArms), f(4, 1, armsLifted), f(4, 1, crook)],
  },
  'side-sitting-thigh': {
    view: { azimuth: 0.45, target: [0, 0.32, 0], distance: 3.2, up: 0.4 }, things: mat,
    frames: [f(0, 0, sitBent), f(1, 1.6, kneeDropped), f(2, 1.6, bothFolded), f(3, 2, leanedBack), f(4, 1, thighOpen, 6), f(4, 1.8, bothFolded), f(4, 1.2, kneeDropped), f(4, 1.4, sitBent)],
  },
};

/** Every step rests at its final position for at least this many seconds, so there is time to read it. */
export const REST = 2;
export const paced = (frames: Frame[]): Frame[] => frames.map((f, i) => (frames[i + 1]?.step === f.step ? f : { ...f, stay: Math.max(REST, f.stay) }));
