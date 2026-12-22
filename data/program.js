// Starting program. sets x min-max (reps, or seconds for holds), rest in seconds.
const i = (ex, sets, min, max, rest, load = null) => ({ ex, sets, min, max, rest, load });
export const SESSIONS = {
  A: { id: 'A', name: 'Strength A', focus: 'Chest, shoulders and legs', kind: 'strength',
    warmup: ['high_knees', 'arm_circles', 'cat_cow'], cooldown: ['chest_stretch', 'hip_flexor'],
    items: [i('push_up', 3, 6, 10, 90), i('towel_row', 3, 8, 12, 75), i('split_squat', 3, 8, 10, 75), i('backpack_rdl', 3, 8, 12, 75, 4), i('pike_push_up', 3, 5, 8, 75), i('lateral_raise', 2, 10, 15, 45, 1), i('reverse_crunch', 2, 8, 12, 45)] },
  B: { id: 'B', name: 'Strength B', focus: 'Back, legs and waist', kind: 'strength',
    warmup: ['high_knees', 'arm_circles', 'cat_cow'], cooldown: ['child_pose', 'deep_squat_hold'],
    items: [i('backpack_row', 3, 8, 12, 60, 4), i('backpack_squat', 3, 8, 12, 90, 4), i('incline_push_up', 3, 8, 15, 75), i('floor_pulldown', 2, 8, 12, 60), i('single_leg_bridge', 3, 8, 12, 45), i('y_raise', 2, 8, 12, 45), i('side_plank', 2, 15, 30, 45)] },
  C: { id: 'C', name: 'Strength C', focus: 'Whole body and posture', kind: 'strength',
    warmup: ['high_knees', 'arm_circles', 'cat_cow'], cooldown: ['chest_stretch', 'hamstring_stretch'],
    items: [i('push_up', 3, 6, 10, 90), i('floor_pulldown', 3, 8, 12, 60), i('reverse_lunge', 2, 8, 10, 75), i('hamstring_slide', 2, 5, 8, 60), i('backpack_curl', 2, 10, 15, 45, 3), i('close_push_up', 2, 8, 12, 60), i('y_raise', 2, 8, 12, 45)] },
  S: { id: 'S', name: 'Skill and mobility', focus: 'Balance, control and easy jumps', kind: 'skill',
    warmup: ['cat_cow', 'arm_circles', 'high_knees'], cooldown: ['deep_squat_hold', 'hip_flexor', 'child_pose'],
    items: [i('squat_jump', 3, 4, 6, 60), i('frog_stand', 4, 8, 20, 60), i('wall_plank', 2, 15, 30, 60), i('hollow_hold', 2, 10, 25, 45), i('calf_raise', 2, 12, 20, 45), i('bird_dog', 2, 6, 10, 45)] },
  // Optional and easy: never missed, never progressed, not counted as training volume. `walk` is minutes of brisk walking.
  L: { id: 'L', name: 'Light day', focus: 'Optional: mobility, posture and balance', kind: 'light', walk: 10,
    warmup: [], cooldown: [],
    items: [i('cat_cow', 1, 45, 60, 15), i('hip_flexor', 2, 20, 30, 20), i('chest_stretch', 1, 20, 30, 15), i('deep_squat_hold', 2, 20, 40, 20), i('balance_stand', 2, 20, 30, 30), i('bird_dog', 2, 6, 8, 30), i('y_raise', 2, 6, 8, 30)] }
};
// Raised when the starting program changes, so older saves can be offered the new one. 2 = balanced classical plan, 3 = light days and fuller meals.
export const PLAN_REV = 3;
// First day of the program. Anyone opening the app later starts on the next Monday.
export const START = '2026-12-28';
export const PREP = [['shop', 'Buy the food for week one', 'groceries'], ['pack', 'Load the backpack with 4 kg of books, packed tight', ''], ['bottles', 'Fill two 1 litre bottles for shoulder raises', ''], ['chair', 'Find a chair that does not slide against the wall', ''], ['towel', 'Find a strong towel for rows', ''], ['kit', 'Check the parts of your weight kit', 'kit'], ['watch', 'Watch the demonstrations for Strength A', 'plan'], ['remind', 'Add the reminders to your calendar', 'reminders'], ['bed', 'Lights out at 21:30 on Sunday', '']];
// Strength goals behind the look, one per main movement: exercise, what counts, three steps. Self-set coaching targets, not norms.
export const MILESTONES = [['push_up', 'reps', [12, 20, 30]], ['pike_push_up', 'reps', [8, 12, 20]], ['backpack_row', 'load', [6, 10, 14]], ['backpack_squat', 'load', [6, 10, 14]], ['backpack_rdl', 'load', [6, 10, 14]], ['side_plank', 'reps', [20, 35, 50]], ['hollow_hold', 'reps', [20, 40, 60]], ['frog_stand', 'reps', [10, 20, 30]]];
// What the weight kit takes over. One for one, so weekly sets and balance stay the same.
export const KIT_SWAPS = { backpack_rdl: 'kit_rdl', backpack_row: 'dumbbell_row', backpack_squat: 'kit_goblet_squat', incline_push_up: 'floor_press', backpack_curl: 'kit_curl' };
// The parts on the seller's list: 4 x 2 kg, 4 x 1.5 kg, two short bars, a connector, one kettlebell rod, two handles, four collars.
// Plates are [kg, how many]. bar, long and bell are the empty weights of a short bar, the joined long bar, and the rod with a handle. Those three are estimates.
export const COMMON_KIT = { plates: [[2, 4], [1.5, 4]], bar: 0.5, bars: 2, long: 1, bell: 1, checked: false };
// Raised when the kit has to be switched on in older saves.
export const KIT_REV = 1;
// Kit exercises that are not in the plan but can be swapped in, with the setup each one uses.
export const KIT_EXTRAS = [['kit_split_squat', 'Dumbbell'], ['bell_deadlift', 'Kettlebell'], ['farmer_hold', 'Two dumbbells'], ['bell_squat', 'Kettlebell'], ['bar_curl', 'Long bar, lighter'], ['bar_row', 'Long bar, heavier'], ['bar_rdl', 'Long bar, heavier'], ['handle_push_up', 'Push-up supports']];
// Weekday (0 = Sunday) to session id.
export const WEEK = { 1: 'A', 2: 'L', 3: 'B', 4: 'L', 5: 'C', 6: 'S' };
export const ROUTINE = {
  morning: [ { id: 'am1', time: '06:00', text: 'Up. Curtains open, bed made, glass of water' }, { id: 'am2', time: '06:05', text: 'Stretch: cat-cow, hip stretch, deep squat' }, { id: 'am3', time: '06:12', text: 'Quick shower, gentle face wash' }, { id: 'am4', time: '06:20', text: 'Moisturiser, sunscreen, deodorant, hair' }, { id: 'am5', time: '06:25', text: 'Proper breakfast' }, { id: 'am6', time: '06:40', text: 'Teeth, dress, last look in the mirror' } ],
  afternoon: [ { id: 'pm1', time: '14:20', text: 'Study block: 50 minutes, phone in another room' }, { id: 'pm2', time: '15:30', text: 'Train, or take a walk on rest days' }, { id: 'pm3', time: '16:45', text: 'Shake, then shower' }, { id: 'pm4', time: '17:30', text: 'Finish homework, then free time' }, { id: 'pm5', time: '18:45', text: 'Room reset: 10 minutes, everything in its place' } ],
  evening: [ { id: 'ev1', time: '20:30', text: 'Lay out clothes, pack the school bag' }, { id: 'ev2', time: '20:50', text: 'Wash face, moisturiser, brush and floss' }, { id: 'ev3', time: '21:00', text: 'Phone away. Read, or play a record' }, { id: 'ev4', time: '21:30', text: 'Lights out' } ]
};
// First-release routine, replaced on load only if it was never edited.
export const OLD_ROUTINE = { morning: ['Up, curtains open, glass of water', 'Morning stretch: cat-cow, hip stretch, deep squat', 'Wash face, moisturiser, sunscreen', 'Proper breakfast', 'Brush teeth, hair, ready'], evening: ['Wash face, moisturiser, brush teeth', 'Lights out'] };
export const SOURCES = [
  ['American Academy of Pediatrics: guidance on resistance training', 'https://www.healthychildren.org/English/news/Pages/Guidance-on-Resistance-Training-for-Children.aspx'],
  ['HealthyChildren.org: strength training', 'https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx'],
  ['AASM: teens need 8 to 10 hours of sleep', 'https://aasm.org/advocacy/position-statements/teen-sleep-duration-health-advisory/'],
  ['CDC: physical activity for ages 6 to 17', 'https://www.cdc.gov/physical-activity-education/guidelines/'],
  ['FSIS: safe cooking temperatures', 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart'],
  ['Food Standards Agency: chilling, freezing and defrosting', 'https://www.food.gov.uk/safety-hygiene/how-to-chill-freeze-and-defrost-food-safely'],
  ['Sports Dietitians Australia: adolescent athlete statement', 'https://pubmed.ncbi.nlm.nih.gov/24668620/'],
  ['Dahab and McCambridge 2009: strength training in children and adolescents', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3445252']
];
