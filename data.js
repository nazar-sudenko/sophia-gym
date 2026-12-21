// Built-in exercise list and ready-made workouts.
// energy: 1 = low, 2 = medium, 3 = high (how much energy the exercise takes to do).
// kind: 'weight' (weight + reps), 'body' (reps, weight optional), 'cardio' (minutes, level, distance), 'time' (seconds held).

const TARGETS = ['Glutes', 'Legs', 'Back', 'Chest', 'Shoulders', 'Arms', 'Core', 'Cardio'];

const EXERCISES = [
  // Glutes and legs
  { id: 'hip-thrust', name: 'Hip thrust', targets: ['Glutes'], energy: 3, equip: 'Barbell', kind: 'weight' },
  { id: 'rdl', name: 'Romanian deadlift', targets: ['Glutes', 'Legs', 'Back'], energy: 3, equip: 'Barbell', kind: 'weight' },
  { id: 'hex-deadlift', name: 'Hex bar deadlift', targets: ['Back', 'Legs', 'Glutes'], energy: 3, equip: 'Hex bar', kind: 'weight' },
  { id: 'squat', name: 'Squat', targets: ['Legs', 'Glutes'], energy: 3, equip: 'Barbell', kind: 'weight' },
  { id: 'bulgarian', name: 'Bulgarian split squat', targets: ['Legs', 'Glutes'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'goblet-squat', name: 'Goblet squat', targets: ['Legs', 'Glutes'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'leg-press', name: 'Leg press', targets: ['Legs', 'Glutes'], energy: 3, equip: 'Machine', kind: 'weight' },
  { id: 'hex-squat', name: 'Hex squat machine', targets: ['Legs', 'Glutes'], energy: 3, equip: 'Machine', kind: 'weight' },
  { id: 'single-leg-rdl', name: 'Single-leg RDL', targets: ['Glutes', 'Legs'], energy: 2, equip: 'Kettlebell', kind: 'weight' },
  { id: 'reverse-lunge', name: 'Supported reverse lunge', targets: ['Legs', 'Glutes'], energy: 2, equip: 'One leg at a time, holding on', kind: 'weight' },
  { id: 'step-up', name: 'Step-up', targets: ['Legs', 'Glutes'], energy: 2, equip: 'Dumbbell', kind: 'weight' },
  { id: 'smith-squat', name: 'Smith machine squat', targets: ['Legs', 'Glutes'], energy: 3, equip: 'Machine', kind: 'weight' },
  { id: 'glute-bridge', name: 'Glute bridge', targets: ['Glutes'], energy: 1, equip: 'Bodyweight', kind: 'body' },
  { id: 'cable-kickback', name: 'Cable kickback', targets: ['Glutes'], energy: 2, equip: 'Cable', kind: 'weight' },
  { id: 'hip-abduction', name: 'Abductor machine', targets: ['Glutes'], energy: 1, equip: 'Machine', kind: 'weight' },
  { id: 'hip-adduction', name: 'Adductor machine', targets: ['Legs'], energy: 1, equip: 'Machine', kind: 'weight' },
  { id: 'leg-curl', name: 'Leg curl', targets: ['Legs'], energy: 1, equip: 'Machine', kind: 'weight' },
  { id: 'leg-extension', name: 'Leg extension', targets: ['Legs'], energy: 2, equip: 'Machine', kind: 'weight' },
  { id: 'calf-raise', name: 'Calf raise', targets: ['Legs'], energy: 1, equip: 'Machine', kind: 'weight' },
  // Back
  { id: 'pull-up', name: 'Assisted pull-up', targets: ['Back', 'Arms'], energy: 3, equip: 'Machine', kind: 'weight' },
  { id: 'bent-row', name: 'Bent-over row', targets: ['Back'], energy: 2, equip: 'Barbell', kind: 'weight' },
  { id: 'lat-pulldown', name: 'Lat pulldown', targets: ['Back', 'Arms'], energy: 3, equip: 'Cable', kind: 'weight' },
  { id: 'seated-row', name: 'Seated cable row', targets: ['Back'], energy: 3, equip: 'Cable', kind: 'weight' },
  { id: 'one-arm-cable-row', name: 'One-arm seated cable row', targets: ['Back'], energy: 3, equip: 'Cable', kind: 'weight' },
  { id: 'one-arm-pulldown', name: 'One-arm lat pulldown', targets: ['Back', 'Arms'], energy: 2, equip: 'Cable', kind: 'weight' },
  { id: 'cable-pullover', name: 'Cable pullover', targets: ['Back'], energy: 2, equip: 'Cable', kind: 'weight' },
  { id: 'shrug', name: 'Shrugs', targets: ['Back', 'Shoulders'], energy: 1, equip: 'Dumbbell', kind: 'weight' },
  { id: 'db-row', name: 'One-arm dumbbell row', targets: ['Back'], energy: 2, equip: 'Dumbbell', kind: 'weight' },
  { id: 'back-ext', name: 'Back extension', targets: ['Back'], energy: 1, equip: 'Bench', kind: 'body' },
  { id: 'face-pull', name: 'Face pull', targets: ['Shoulders', 'Back'], energy: 2, equip: 'Cable', kind: 'weight' },
  // Chest
  { id: 'bench-press', name: 'Bench press', targets: ['Chest', 'Arms'], energy: 3, equip: 'Barbell', kind: 'weight' },
  { id: 'db-press', name: 'Dumbbell chest press', targets: ['Chest', 'Arms'], energy: 2, equip: 'Dumbbell', kind: 'weight' },
  { id: 'chest-press', name: 'Chest press machine', targets: ['Chest', 'Arms'], energy: 2, equip: 'Machine', kind: 'weight' },
  { id: 'push-up', name: 'Push-up', targets: ['Chest', 'Arms'], energy: 2, equip: 'Bodyweight', kind: 'body' },
  { id: 'chest-fly', name: 'Chest fly machine', targets: ['Chest'], energy: 1, equip: 'Machine', kind: 'weight' },
  { id: 'dips', name: 'Dips', targets: ['Chest', 'Arms'], energy: 3, equip: 'Dip bars or machine', kind: 'body' },
  { id: 'cable-fly', name: 'Cable chest fly', targets: ['Chest'], energy: 2, equip: 'Cable', kind: 'weight' },
  { id: 'incline-db-press', name: 'Incline dumbbell press', targets: ['Chest', 'Shoulders', 'Arms'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  // Shoulders
  { id: 'shoulder-press', name: 'Dumbbell shoulder press', targets: ['Shoulders', 'Arms'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'arnold-press', name: 'Arnold press', targets: ['Shoulders'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'lateral-raise', name: 'Lateral raise', targets: ['Shoulders'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'cable-lateral', name: 'Cable lateral raise', targets: ['Shoulders'], energy: 3, equip: 'Cable', kind: 'weight' },
  { id: 'barbell-ohp', name: 'Barbell shoulder press', targets: ['Shoulders', 'Arms'], energy: 3, equip: 'Barbell', kind: 'weight' },
  { id: 'kb-snatch', name: 'Kettlebell snatch', targets: ['Shoulders', 'Glutes', 'Legs'], energy: 3, equip: 'Kettlebell', kind: 'weight' },
  { id: 'skier', name: 'Skier', targets: ['Shoulders', 'Back'], energy: 2, equip: 'Rear delts', kind: 'weight' },
  // Arms
  { id: 'barbell-curl', name: 'Barbell bicep curl', targets: ['Arms'], energy: 3, equip: 'Barbell', kind: 'weight' },
  { id: 'bicep-curl', name: 'Dumbbell bicep curl', targets: ['Arms'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'hammer-curl', name: 'Hammer curl', targets: ['Arms'], energy: 2, equip: 'Dumbbell', kind: 'weight' },
  { id: 'tricep-pushdown', name: 'Tricep pushdown', targets: ['Arms'], energy: 3, equip: 'Cable', kind: 'weight' },
  { id: 'tricep-ext', name: 'Overhead tricep extension', targets: ['Arms'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'preacher-curl', name: 'One-arm preacher curl', targets: ['Arms'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'spider-curl', name: 'Spider curl', targets: ['Arms'], energy: 3, equip: 'Dumbbell', kind: 'weight' },
  { id: 'french-pushup', name: 'French push-up', targets: ['Arms'], energy: 3, equip: 'Bodyweight', kind: 'body' },
  { id: 'forearm-curl', name: 'Behind-the-back forearm curl', targets: ['Arms'], energy: 2, equip: 'Barbell', kind: 'weight' },
  { id: 'tricep-kickback', name: 'Tricep kickback', targets: ['Arms'], energy: 2, equip: 'Dumbbell', kind: 'weight' },
  { id: 'one-arm-pushdown', name: 'One-arm cable tricep pushdown', targets: ['Arms'], energy: 2, equip: 'Cable', kind: 'weight' },
  // Core
  { id: 'cable-crunch', name: 'Cable crunch', targets: ['Core'], energy: 2, equip: 'Cable', kind: 'weight' },
  { id: 'leg-raise', name: 'Hanging leg raise', targets: ['Core'], energy: 3, equip: 'Bar', kind: 'body' },
  { id: 'dead-bug', name: 'Dead bug', targets: ['Core'], energy: 2, equip: 'Bodyweight', kind: 'body' },
  { id: 'sit-up', name: 'Sit-up', targets: ['Core'], energy: 1, equip: 'Bodyweight', kind: 'body' },
  { id: 'russian-twist', name: 'Russian twist', targets: ['Core'], energy: 2, equip: 'Bodyweight', kind: 'body' },
  { id: 'plank', name: 'Plank', targets: ['Core'], energy: 2, equip: 'Bodyweight', kind: 'time' },
  { id: 'side-bend', name: 'Dumbbell side bend', targets: ['Core'], energy: 2, equip: 'Dumbbell', kind: 'weight' },
  { id: 'reverse-core-lift', name: 'Reverse core lift', targets: ['Core'], energy: 2, equip: 'Dip station, lift the hips', kind: 'body' },
  // Cardio
  { id: 'stairmaster', name: 'Stairmaster', targets: ['Cardio', 'Legs'], energy: 3, equip: 'Machine', kind: 'cardio' },
  { id: 'treadmill', name: 'Treadmill running', targets: ['Cardio'], energy: 3, equip: 'Machine', kind: 'cardio' },
  { id: 'incline-walk', name: 'Treadmill incline walk', targets: ['Cardio', 'Legs'], energy: 2, equip: 'Machine', kind: 'cardio' },
  { id: 'bike', name: 'Exercise bike', targets: ['Cardio', 'Legs'], energy: 2, equip: 'Machine', kind: 'cardio' },
  { id: 'elliptical', name: 'Elliptical', targets: ['Cardio'], energy: 2, equip: 'Machine', kind: 'cardio' },
  { id: 'rower', name: 'Rowing machine', targets: ['Cardio', 'Back'], energy: 3, equip: 'Machine', kind: 'cardio' }
];

// Ready-made workouts, heavy first. plan: [exerciseId, sets, reps/minutes text]
const WORKOUTS = [
  { id: 'full-a', name: 'Full body A', tag: 'Full body', mins: 50, plan: [
    ['hip-thrust', 4, '10'], ['goblet-squat', 3, '10'], ['lat-pulldown', 3, '10'], ['shoulder-press', 3, '10'], ['cable-kickback', 3, '12'], ['dead-bug', 3, '12'] ] },
  { id: 'full-b', name: 'Full body B', tag: 'Full body', mins: 50, plan: [
    ['rdl', 4, '8'], ['reverse-lunge', 3, '10'], ['seated-row', 3, '10'], ['db-press', 3, '10'], ['hip-abduction', 3, '15'], ['plank', 3, '45 sec'] ] },
  { id: 'glutes', name: 'Glutes & hamstrings', tag: 'Glutes', mins: 50, plan: [
    ['rdl', 4, '8'], ['hip-thrust', 4, '10'], ['bulgarian', 3, '10'], ['cable-kickback', 3, '12'], ['hip-abduction', 3, '15'] ] },
  { id: 'upper', name: 'Upper body', tag: 'Upper', mins: 45, plan: [
    ['pull-up', 3, '8'], ['shoulder-press', 3, '10'], ['seated-row', 3, '10'], ['lateral-raise', 3, '12'], ['bicep-curl', 3, '12'], ['tricep-pushdown', 3, '12'] ] },
  { id: 'cardio-core', name: 'Cardio & core', tag: 'Cardio', mins: 40, plan: [
    ['stairmaster', 1, '20 min'], ['incline-walk', 1, '10 min'], ['plank', 3, '45 sec'], ['sit-up', 3, '15'] ] }
];
