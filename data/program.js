// Starting program. sets x min-max (reps, or seconds for holds), rest in seconds.
const i = (ex, sets, min, max, rest, load = null) => ({ ex, sets, min, max, rest, load });
export const SESSIONS = {
  A: { id: 'A', name: 'Strength A', focus: 'Chest, shoulders and legs', kind: 'strength',
    warmup: ['high_knees', 'arm_circles', 'cat_cow'], cooldown: ['chest_stretch', 'hip_flexor'],
    items: [i('push_up', 3, 6, 10, 90), i('towel_row', 3, 8, 12, 75), i('split_squat', 3, 8, 10, 75), i('backpack_rdl', 2, 8, 12, 75, 4), i('pike_push_up', 3, 5, 8, 75), i('lateral_raise', 2, 10, 15, 45, 1), i('reverse_crunch', 2, 8, 12, 45)] },
  B: { id: 'B', name: 'Strength B', focus: 'Back width and squat', kind: 'strength',
    warmup: ['high_knees', 'arm_circles', 'cat_cow'], cooldown: ['child_pose', 'deep_squat_hold'],
    items: [i('backpack_row', 3, 8, 12, 60, 4), i('backpack_squat', 3, 8, 12, 90, 4), i('incline_push_up', 3, 8, 15, 75), i('floor_pulldown', 2, 8, 12, 60), i('single_leg_bridge', 2, 8, 12, 45), i('y_raise', 2, 8, 12, 45), i('plank', 2, 30, 45, 45)] },
  C: { id: 'C', name: 'Strength C', focus: 'Arms, shoulders and whole body', kind: 'strength',
    warmup: ['high_knees', 'arm_circles', 'cat_cow'], cooldown: ['chest_stretch', 'hamstring_stretch'],
    items: [i('push_up', 3, 6, 10, 90), i('floor_pulldown', 3, 8, 12, 60), i('reverse_lunge', 3, 8, 10, 75), i('hamstring_slide', 2, 5, 8, 60), i('backpack_curl', 3, 10, 15, 45, 3), i('close_push_up', 2, 8, 12, 60), i('lateral_raise', 2, 10, 15, 45, 1)] },
  S: { id: 'S', name: 'Skill and mobility', focus: 'Balance, control and easy jumps', kind: 'skill',
    warmup: ['cat_cow', 'arm_circles', 'high_knees'], cooldown: ['deep_squat_hold', 'hip_flexor', 'child_pose'],
    items: [i('squat_jump', 3, 4, 6, 60), i('frog_stand', 4, 8, 20, 60), i('wall_plank', 3, 15, 30, 60), i('hollow_hold', 3, 10, 25, 45), i('calf_raise', 2, 12, 20, 45)] }
};
// First day of the program. Anyone opening the app later starts on the next Monday.
export const START = '2026-12-28';
export const PREP = [['shop', 'Buy the food for week one', 'groceries'], ['pack', 'Load the backpack with 4 kg of books, packed tight', ''], ['bottles', 'Fill two 1 litre bottles for shoulder raises', ''], ['chair', 'Find a chair that does not slide against the wall', ''], ['towel', 'Find a strong towel for rows', ''], ['watch', 'Watch the demonstrations for Strength A', 'plan'], ['remind', 'Add the reminders to your calendar', 'reminders'], ['bed', 'Lights out at 21:30 on Sunday', '']];
// Strength goals behind the look: exercise, what counts, three steps. Self-set coaching targets, not norms.
export const MILESTONES = [['push_up', 'reps', [12, 20, 30]], ['pike_push_up', 'reps', [8, 12, 20]], ['backpack_row', 'load', [6, 10, 15]], ['backpack_curl', 'load', [5, 8, 12]], ['backpack_squat', 'load', [6, 10, 15]], ['hollow_hold', 'reps', [20, 40, 60]]];
// Weekday (0 = Sunday) to session id.
export const WEEK = { 1: 'A', 3: 'B', 5: 'C', 6: 'S' };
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
  ['Sports Dietitians Australia: adolescent athlete statement', 'https://pubmed.ncbi.nlm.nih.gov/24668620/']
];
