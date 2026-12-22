// Exercise library. `easier`, `harder` and `alts` hold exercise ids.
// `load: true` means resistance in kg is logged. `hands: 2` means a dumbbell in each hand, and the weight is per hand. `tool` is the kit part that holds the plates: short bar unless it says long or bell. `side: true` means targets are per side.
const E = [];
const add = (id, name, pattern, o) => E.push({ id, name, pattern, type: 'reps', side: false, load: false, equip: [], alts: [], easier: null, harder: null, video: null, ...o });

// Horizontal push
add('incline_push_up', 'Incline push-up', 'Horizontal push', {
  level: 1, equip: ['chair'], primary: 'Chest, triceps', secondary: 'Front shoulders, core',
  start: 'Push the chair against a wall so it cannot slide. Hands on the seat, body in one straight line.',
  steps: ['Squeeze your glutes and brace your stomach.', 'Lower your chest to the seat over about 2 seconds.', 'Push away until your arms are straight.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Hips sagging', 'Elbows flared straight out', 'Half reps'],
  safety: 'Test the chair with your hands before every set. It must not move.', harder: 'push_up', alts: ['push_up'] });
add('push_up', 'Push-up', 'Horizontal push', {
  level: 2, primary: 'Chest, triceps', secondary: 'Front shoulders, core',
  start: 'Hands slightly wider than your shoulders, body straight from head to heels.',
  steps: ['Brace your stomach and squeeze your glutes.', 'Lower until your chest is just above the floor, elbows about 45 degrees from your body.', 'Push the floor away until your arms are straight.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Hips sagging or piking', 'Head dropping forward', 'Rushing the way down'],
  safety: 'Stop the set when your body line breaks. If your wrists ache, make fists on a folded towel.',
  easier: 'incline_push_up', harder: 'backpack_push_up', alts: ['incline_push_up', 'floor_press'], video: ['qoZ6NGEq8_4', 'Major Calisthenics'] });
add('handle_push_up', 'Push-up on handles', 'Horizontal push', {
  level: 2, equip: ['kit', 'handles'], primary: 'Chest, triceps', secondary: 'Front shoulders, core',
  start: 'Set both handles flat on a non-slip floor, slightly wider than your shoulders. Grip them with straight wrists, body in one line.',
  steps: ['Brace your stomach and squeeze your glutes.', 'Lower until your chest is level with your hands, no deeper.', 'Push away until your arms are straight.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Handles sliding or tipping', 'Dropping too deep', 'Hips sagging'],
  safety: 'Lean on the handles first. Use the floor instead if they rock or slide.', easier: 'incline_push_up', harder: 'backpack_push_up', alts: ['push_up', 'incline_push_up'] });
add('backpack_push_up', 'Backpack push-up', 'Horizontal push', {
  level: 3, load: true, equip: ['backpack'], primary: 'Chest, triceps', secondary: 'Front shoulders, core',
  start: 'Wear the backpack high and tight, then take a normal push-up position.',
  steps: ['Tighten both straps so nothing shifts.', 'Lower with control, keeping your body straight.', 'Push up without letting your hips drop.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Pack sliding toward the neck', 'Too much load too soon', 'Sagging hips'],
  safety: 'Start with 2-3 kg. Go to your knees if you get stuck.', easier: 'push_up', harder: 'decline_push_up', alts: ['push_up', 'decline_push_up'] });
add('decline_push_up', 'Decline push-up', 'Horizontal push', {
  level: 3, equip: ['chair'], primary: 'Upper chest, triceps', secondary: 'Shoulders, core',
  start: 'Chair against a wall. Feet on the seat, hands on the floor, body straight.',
  steps: ['Walk your hands out until your body is level.', 'Lower your chest with control.', 'Push up and keep your stomach tight.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Lower back arching', 'Head touching first', 'Loose feet'],
  safety: 'Step down one foot at a time. Skip this if the chair moves at all.', easier: 'push_up', alts: ['push_up', 'backpack_push_up'] });
add('floor_press', 'Dumbbell floor press', 'Horizontal push', {
  level: 2, load: true, hands: 2, equip: ['kit'], primary: 'Chest, triceps', secondary: 'Front shoulders',
  start: 'Sit with a dumbbell on each thigh, then lie back with your knees bent and the weights above your chest.',
  steps: ['Lower until your upper arms touch the floor.', 'Pause for a moment.', 'Press up until your arms are straight.'],
  breath: 'In on the way down, out as you press.', mistakes: ['Bouncing the elbows', 'Wrists bent back'],
  safety: 'Check that every collar is locked before lifting anything over your body. Keep 2 reps in reserve. If you get stuck, rest your arms on the floor and tip the weights out to the sides.', easier: 'push_up', alts: ['push_up'] });

add('close_push_up', 'Close-hand incline push-up', 'Arms', {
  level: 2, equip: ['chair'], primary: 'Triceps, chest', secondary: 'Front shoulders, core',
  start: 'Push the chair against a wall so it cannot slide. Hands on the seat, shoulder width or slightly closer, body straight.',
  steps: ['Brace your stomach and squeeze your glutes.', 'Lower with your elbows brushing your ribs.', 'Push away until your arms are straight.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Elbows flaring out', 'Hands touching each other', 'Hips sagging'],
  safety: 'Test the chair before every set. If your wrists ache, move your hands a little wider.', easier: 'incline_push_up', alts: ['incline_push_up', 'push_up'] });

// Vertical push
add('lateral_raise', 'Bottle lateral raise', 'Shoulders', {
  level: 1, load: true, primary: 'Side shoulders', secondary: 'Upper back',
  start: 'Stand tall with a filled water bottle in each hand. A full 1 litre bottle weighs about 1 kg.',
  steps: ['Keep a small bend in your elbows.', 'Lift out to the sides, a little in front of your body, to shoulder height.', 'Lower over 3 seconds.'],
  breath: 'Out as you lift, in as you lower.', mistakes: ['Swinging your body', 'Shrugging', 'Lifting above your shoulders'],
  safety: 'Close the lids tightly. Stay light. Stop if the front of your shoulder pinches.', alts: ['pike_hold'] });
add('pike_push_up', 'Pike push-up', 'Vertical push', {
  level: 3, primary: 'Shoulders, triceps', secondary: 'Upper chest, core',
  start: 'From a push-up position, walk your feet in and lift your hips into an upside-down V.',
  steps: ['Look toward your feet.', 'Lower the top of your head slightly in front of your hands.', 'Push back up into the V.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Turning it into a push-up', 'Elbows flaring wide', 'Dropping quickly'],
  safety: 'Lower slowly and stop just above the floor. Put a folded towel under your head.', easier: 'pike_hold', alts: ['pike_hold', 'incline_push_up'], video: ['paCOGgmLCA0', 'Paul Twyman'] });
add('pike_hold', 'Pike hold', 'Vertical push', {
  level: 1, type: 'hold', primary: 'Shoulders', secondary: 'Triceps, core, hamstrings',
  start: 'Hands and feet on the floor, hips high.',
  steps: ['Push the floor away and lift your shoulders toward your ears.', 'Keep your arms straight.', 'Bend your knees a little if your hamstrings pull.'],
  breath: 'Slow, steady breaths.', mistakes: ['Bent elbows', 'Rounded back', 'Holding your breath'],
  safety: 'Come down if you feel light-headed.', harder: 'pike_push_up', alts: ['wall_plank'] });

// Pulling
add('towel_row', 'Foot-looped towel row', 'Horizontal pull', {
  level: 1, equip: ['towel'], primary: 'Upper back, lats', secondary: 'Biceps, grip',
  start: 'Sit tall on the floor. Loop a strong towel around the middle of one foot and hold both ends.',
  steps: ['Push your foot away to create resistance.', 'Pull your elbows back past your ribs over 3 seconds while your leg resists.', 'Squeeze your shoulder blades for 1 second, then let your leg win slowly.'],
  breath: 'Out as you pull, in as you return.', mistakes: ['Leaning back to cheat', 'Shrugging', 'Leg not resisting'],
  safety: 'Keep the towel on the middle of your foot, never near the toes, and away from your face. Swap feet each set.', harder: 'backpack_row', alts: ['backpack_row', 'floor_pulldown'] });
add('backpack_row', 'One-arm backpack row', 'Horizontal pull', {
  level: 2, side: true, load: true, equip: ['backpack', 'chair'], primary: 'Lats, upper back', secondary: 'Biceps, rear shoulders',
  start: 'One hand on a stable chair, hips back, back flat. Hold the pack by its top handle.',
  steps: ['Let your arm hang long.', 'Pull your elbow toward your hip.', 'Pause, then lower over 2 seconds.'],
  breath: 'Out as you pull, in as you lower.', mistakes: ['Twisting your body', 'Rounding your back', 'Pulling to the shoulder'],
  safety: 'Check the handle stitching first. Pack books tightly so the weight does not swing.', easier: 'towel_row', alts: ['towel_row', 'dumbbell_row'], video: ['puaKVJOY8eg', 'Dr. Jacob Goodin'] });
add('dumbbell_row', 'One-arm dumbbell row', 'Horizontal pull', {
  level: 2, side: true, load: true, equip: ['kit', 'chair'], primary: 'Lats, upper back', secondary: 'Biceps, rear shoulders',
  start: 'One hand on a stable chair, hips back, back flat. Hold the dumbbell in the other hand.',
  steps: ['Let your arm hang long.', 'Pull your elbow toward your hip.', 'Lower over 2 seconds.'],
  breath: 'Out as you pull, in as you lower.', mistakes: ['Twisting', 'Rounding your back'],
  safety: 'Check that the collars are locked before each set.', easier: 'backpack_row', alts: ['backpack_row', 'towel_row'] });
add('bar_row', 'Long-bar row', 'Horizontal pull', {
  level: 2, load: true, tool: 'long', equip: ['kit', 'long_bar'], primary: 'Upper back, lats', secondary: 'Biceps, rear shoulders, lower back',
  start: 'Hold the long bar with both hands, knees soft. Push your hips back until your body leans well forward, back flat.',
  steps: ['Let your arms hang long.', 'Pull the bar to your stomach.', 'Pause, then lower over 2 seconds.'],
  breath: 'Out as you pull, in as you lower.', mistakes: ['Standing up as you pull', 'Rounding your back', 'Jerking the bar'],
  safety: 'Check every joint of the bar and both collars. If your lower back gets tired, use the one-arm row instead.', easier: 'dumbbell_row', alts: ['dumbbell_row', 'backpack_row', 'towel_row'] });
add('floor_pulldown', 'Prone towel pulldown', 'Vertical pull', {
  level: 1, equip: ['towel'], primary: 'Lats, mid back', secondary: 'Rear shoulders, lower back',
  start: 'Lie face down, arms overhead, holding a towel stretched tight between your hands.',
  steps: ['Lift your chest slightly.', 'Pull the towel apart the whole time.', 'Bring your elbows down toward your ribs, then reach long again.'],
  breath: 'Out as you pull, in as you reach.', mistakes: ['Loose towel', 'Lifting too high', 'Looking up'],
  safety: 'Keep your eyes on the floor and your neck long.', harder: 'chin_up_negative', alts: ['towel_row', 'y_raise'] });
add('chin_up_negative', 'Slow chin-up lowering', 'Vertical pull', {
  level: 3, equip: ['pullup_bar'], primary: 'Lats, biceps', secondary: 'Upper back, grip, core',
  start: 'Use a properly mounted bar. Step up so your chin is over it, palms facing you.',
  steps: ['Hold the top for 1 second.', 'Lower yourself over 3-5 seconds.', 'Step back up. Do not jump.'],
  breath: 'Slow breath out on the way down.', mistakes: ['Dropping fast', 'Swinging', 'Letting go tired'],
  safety: 'Only on a bar made and fitted to hold you. Never on a towel over a door or a bar laid across chairs.', easier: 'floor_pulldown', harder: 'chin_up', alts: ['floor_pulldown', 'backpack_row'] });
add('chin_up', 'Chin-up', 'Vertical pull', {
  level: 4, equip: ['pullup_bar'], primary: 'Lats, biceps', secondary: 'Upper back, grip, core',
  start: 'Hang from a properly mounted bar, palms facing you.',
  steps: ['Pull your shoulders down first.', 'Pull your chest toward the bar.', 'Lower all the way with control.'],
  breath: 'Out as you pull, in as you lower.', mistakes: ['Kicking', 'Half reps', 'Shrugging'],
  safety: 'Only on a bar made and fitted to hold you.', easier: 'chin_up_negative', alts: ['chin_up_negative', 'backpack_row'] });
add('y_raise', 'Prone Y raise', 'Horizontal pull', {
  level: 1, primary: 'Mid and lower traps, rear shoulders', secondary: 'Lower back',
  start: 'Lie face down with your arms overhead in a Y, thumbs up.',
  steps: ['Pull your shoulder blades down.', 'Lift your arms a few centimetres.', 'Hold 2 seconds, then lower.'],
  breath: 'Out as you lift.', mistakes: ['Shrugging', 'Throwing the arms up'],
  safety: 'Small and controlled is right here.', harder: 'floor_pulldown', alts: ['floor_pulldown'] });
add('backpack_curl', 'Backpack curl', 'Arms', {
  level: 1, load: true, equip: ['backpack'], primary: 'Biceps', secondary: 'Forearms',
  start: 'Stand tall, holding the pack by its top handle with both hands.',
  steps: ['Keep your elbows by your ribs.', 'Curl toward your chest.', 'Lower over 3 seconds.'],
  breath: 'Out as you curl.', mistakes: ['Swinging your back', 'Elbows drifting forward'],
  safety: 'Use a load you can move without leaning back.', alts: ['towel_row'] });

add('bar_curl', 'Long-bar curl', 'Arms', {
  level: 1, load: true, tool: 'long', equip: ['kit', 'long_bar'], primary: 'Biceps', secondary: 'Forearms',
  start: 'Stand tall with the long bar in both hands, palms facing forward.',
  steps: ['Keep your elbows by your ribs.', 'Curl toward your chest.', 'Lower over 3 seconds.'],
  breath: 'Out as you curl, in as you lower.', mistakes: ['Swinging your back', 'Elbows drifting forward'],
  safety: 'Check every joint of the bar and both collars. Use a weight you can move without leaning back.', alts: ['kit_curl', 'backpack_curl', 'towel_row'] });
add('kit_curl', 'One-arm dumbbell curl', 'Arms', {
  level: 1, side: true, load: true, equip: ['kit'], primary: 'Biceps', secondary: 'Forearms',
  start: 'Stand tall with the dumbbell in one hand, palm facing forward.',
  steps: ['Keep your elbow by your ribs.', 'Curl toward your shoulder.', 'Lower over 3 seconds.'],
  breath: 'Out as you curl, in as you lower.', mistakes: ['Swinging your back', 'Elbow drifting forward'],
  safety: 'Check that the collars are locked. Use a weight you can move without leaning back.', alts: ['backpack_curl', 'towel_row'] });

// Legs
add('squat', 'Bodyweight squat', 'Squat', {
  level: 1, primary: 'Quads, glutes', secondary: 'Hamstrings, core',
  start: 'Feet about shoulder width, toes slightly out.',
  steps: ['Sit down between your hips.', 'Keep your heels down and knees in line with your toes.', 'Stand tall.'],
  breath: 'In on the way down, out as you stand.', mistakes: ['Knees falling in', 'Heels lifting', 'Bouncing'],
  safety: 'Only go as deep as you can control.', harder: 'backpack_squat', alts: ['backpack_squat', 'split_squat'], video: ['ZLJBfYF_oO0', 'Born Fitness'] });
add('backpack_squat', 'Backpack goblet squat', 'Squat', {
  level: 2, load: true, equip: ['backpack'], primary: 'Quads, glutes', secondary: 'Core, upper back',
  start: 'Hug the pack against your chest, feet about shoulder width.',
  steps: ['Brace your stomach.', 'Sit down between your hips for 3 seconds.', 'Stand up without tipping forward.'],
  breath: 'In on the way down, out as you stand.', mistakes: ['Pack drifting away', 'Rounding your back', 'Knees falling in'],
  safety: 'If you get stuck, set the pack down in front of you.', easier: 'squat', harder: 'bulgarian_split_squat', alts: ['squat', 'split_squat', 'kit_goblet_squat'], video: ['MeIiIdhvXT4', 'ScottHermanFitness'] });
add('kit_goblet_squat', 'Dumbbell goblet squat', 'Squat', {
  level: 2, load: true, equip: ['kit'], primary: 'Quads, glutes', secondary: 'Core, upper back',
  start: 'Hold one weight upright against your chest.',
  steps: ['Brace your stomach.', 'Sit down between your hips.', 'Stand up tall.'],
  breath: 'In on the way down, out as you stand.', mistakes: ['Weight drifting away', 'Knees falling in'],
  safety: 'Check that the collars are locked. Set the weight down if you get stuck.', easier: 'squat', alts: ['backpack_squat', 'squat'], harder: 'kit_split_squat' });
add('split_squat', 'Split squat', 'Single leg', {
  level: 2, side: true, primary: 'Quads, glutes', secondary: 'Hamstrings, balance',
  start: 'Take a long step forward and stay there, back heel lifted.',
  steps: ['Drop your back knee straight down.', 'Stop just above the floor.', 'Push through your front heel.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Feet on one line', 'Front heel lifting', 'Falling forward'],
  safety: 'Stand near a wall so you can touch it for balance.', easier: 'squat', harder: 'bulgarian_split_squat', alts: ['reverse_lunge', 'squat', 'kit_split_squat'], video: ['4aqrcebiFZo', 'Born Fitness'] });
add('reverse_lunge', 'Reverse lunge', 'Single leg', {
  level: 2, side: true, primary: 'Glutes, quads', secondary: 'Hamstrings, balance',
  start: 'Stand tall with your feet hip width apart.',
  steps: ['Step back softly.', 'Lower until your back knee is just above the floor.', 'Push through your front foot to stand.'],
  breath: 'In as you step, out as you stand.', mistakes: ['Short step', 'Knee slamming down', 'Leaning sideways'],
  safety: 'Clear the space behind you.', easier: 'split_squat', harder: 'bulgarian_split_squat', alts: ['split_squat', 'squat'] });
add('bulgarian_split_squat', 'Rear-foot-raised split squat', 'Single leg', {
  level: 3, side: true, equip: ['chair'], primary: 'Quads, glutes', secondary: 'Hamstrings, hip mobility',
  start: 'Chair against a wall behind you. Rest the top of one foot on the seat.',
  steps: ['Hop your front foot forward until you feel steady.', 'Lower with control.', 'Push through your front heel.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Standing too close', 'Pushing with the back foot', 'Knee falling in'],
  safety: 'Keep one hand near a wall. Stop if the chair shifts.', easier: 'split_squat', alts: ['split_squat', 'reverse_lunge'] });
add('calf_raise', 'Calf raise', 'Single leg', {
  level: 1, primary: 'Calves', secondary: 'Ankles, feet', start: 'Stand near a wall for balance.',
  steps: ['Rise onto the balls of your feet.', 'Pause for 1 second.', 'Lower slowly.'], breath: 'Breathe normally.',
  mistakes: ['Bouncing', 'Rolling outward'], safety: 'Hold the wall lightly.', harder: 'single_leg_calf_raise', alts: ['squat'] });
add('single_leg_calf_raise', 'Single-leg calf raise', 'Single leg', {
  level: 2, side: true, primary: 'Calves', secondary: 'Ankles, feet, balance', start: 'Stand on one leg beside a wall, fingertips on it, other foot off the floor.',
  steps: ['Rise onto the ball of your foot.', 'Pause for 1 second at the top.', 'Lower over 2 seconds, then finish the set before you switch.'], breath: 'Breathe normally.',
  mistakes: ['Pushing off the wall', 'Rolling outward', 'Bouncing'], safety: 'Stay on flat, dry floor and keep a hand near the wall.', easier: 'calf_raise', alts: ['calf_raise'] });

add('kit_split_squat', 'Dumbbell split squat', 'Single leg', {
  level: 3, side: true, load: true, equip: ['kit'], primary: 'Quads, glutes', secondary: 'Hamstrings, core, balance',
  start: 'Hold one dumbbell upright against your chest. Take a long step forward and stay there, back heel lifted.',
  steps: ['Drop your back knee straight down.', 'Stop just above the floor.', 'Push through your front heel.'],
  breath: 'In on the way down, out as you push.', mistakes: ['Feet on one line', 'Front heel lifting', 'Weight drifting away'],
  safety: 'Learn it without weight first. Check the collars, and set the weight down if you lose balance.', easier: 'split_squat', alts: ['split_squat', 'reverse_lunge'] });

add('bell_squat', 'Kettlebell squat', 'Squat', {
  level: 2, load: true, tool: 'bell', equip: ['kit', 'kettle'], primary: 'Quads, glutes', secondary: 'Core, upper back',
  start: 'Hold the kettlebell by the sides of its handle, close to your chest, feet about shoulder width.',
  steps: ['Brace your stomach.', 'Sit down between your hips.', 'Stand up tall.'],
  breath: 'In on the way down, out as you stand.', mistakes: ['Weight drifting away', 'Knees falling in', 'Rounding your back'],
  safety: 'Check that the handle is screwed on fully. Set the weight down in front of you if you get stuck.', easier: 'squat', harder: 'kit_split_squat', alts: ['kit_goblet_squat', 'backpack_squat', 'squat'] });

// Hinge
add('glute_bridge', 'Glute bridge', 'Hip hinge', {
  level: 1, primary: 'Glutes', secondary: 'Hamstrings, core',
  start: 'Lie on your back, knees bent, feet flat.',
  steps: ['Flatten your lower back.', 'Push through your heels until your hips are in line with your knees.', 'Pause 1 second, then lower.'],
  breath: 'Out as you lift.', mistakes: ['Arching your lower back', 'Pushing through your toes'],
  safety: 'You should feel your glutes, not your back.', harder: 'single_leg_bridge', alts: ['single_leg_bridge', 'backpack_rdl'] });
add('single_leg_bridge', 'Single-leg glute bridge', 'Hip hinge', {
  level: 2, side: true, primary: 'Glutes', secondary: 'Hamstrings, core',
  start: 'Lie on your back with one foot flat and the other leg long.',
  steps: ['Keep your hips level.', 'Push through the heel of your bent leg.', 'Pause, then lower slowly.'],
  breath: 'Out as you lift.', mistakes: ['One hip dropping', 'Arching your back'],
  safety: 'Shorten the range if your hamstring cramps.', easier: 'glute_bridge', harder: 'hamstring_slide', alts: ['glute_bridge'] });
add('hamstring_slide', 'Towel hamstring slide', 'Hip hinge', {
  level: 3, equip: ['towel'], primary: 'Hamstrings', secondary: 'Glutes, core',
  start: 'On a smooth floor, lie on your back with your heels on a towel and your hips lifted.',
  steps: ['Slide your heels away slowly.', 'Keep your hips up as long as you can.', 'Pull your heels back in. If that is too hard, lower your hips and reset.'],
  breath: 'In as you slide out, out as you pull in.', mistakes: ['Hips dropping early', 'Going too far too soon'],
  safety: 'Start with a short slide. Stop if you feel a sharp pull.', easier: 'single_leg_bridge', alts: ['single_leg_bridge', 'glute_bridge'], video: ['cWSsWpuxmYM', 'Nick Brattain', 42, 55] });
add('backpack_rdl', 'Backpack Romanian deadlift', 'Hip hinge', {
  level: 2, load: true, equip: ['backpack'], primary: 'Hamstrings, glutes', secondary: 'Back, grip',
  start: 'Stand tall holding the pack in front of your thighs, knees soft.',
  steps: ['Push your hips straight back.', 'Keep the pack close and your back flat.', 'Stop when your hamstrings feel tight, then stand tall.'],
  breath: 'In as you hinge, out as you stand.', mistakes: ['Squatting instead of hinging', 'Rounding your back', 'Pack drifting forward'],
  safety: 'Learn the movement light. Stop if you feel it in your lower back.', easier: 'glute_bridge', harder: 'single_leg_rdl', alts: ['glute_bridge', 'single_leg_rdl'], video: ['AwOmz1hk6FU', 'Building Might'] });
add('kit_rdl', 'Dumbbell Romanian deadlift', 'Hip hinge', {
  level: 2, load: true, equip: ['kit'], primary: 'Hamstrings, glutes', secondary: 'Back, grip',
  start: 'Stand tall with one dumbbell held in both hands in front of your thighs, knees soft.',
  steps: ['Push your hips straight back.', 'Keep the weight close to your legs and your back flat.', 'Stop when your hamstrings feel tight, then stand tall.'],
  breath: 'In as you hinge, out as you stand.', mistakes: ['Squatting instead of hinging', 'Rounding your back', 'Weight drifting forward'],
  safety: 'Check that the collars are locked. Stop if you feel it in your lower back.', easier: 'glute_bridge', harder: 'single_leg_rdl', alts: ['backpack_rdl', 'glute_bridge'] });
add('bar_rdl', 'Long-bar Romanian deadlift', 'Hip hinge', {
  level: 2, load: true, tool: 'long', equip: ['kit', 'long_bar'], primary: 'Hamstrings, glutes', secondary: 'Back, grip',
  start: 'Stand tall with the long bar in both hands in front of your thighs, knees soft.',
  steps: ['Push your hips straight back.', 'Slide the bar down close to your legs, back flat.', 'Stop when your hamstrings feel tight, then stand tall.'],
  breath: 'In as you hinge, out as you stand.', mistakes: ['Squatting instead of hinging', 'Rounding your back', 'Bar drifting forward'],
  safety: 'Check every joint of the bar and both collars. Stop if you feel it in your lower back.', easier: 'kit_rdl', harder: 'single_leg_rdl', alts: ['kit_rdl', 'backpack_rdl'] });
add('bell_deadlift', 'Kettlebell deadlift', 'Hip hinge', {
  level: 1, load: true, tool: 'bell', equip: ['kit', 'kettle'], primary: 'Glutes, hamstrings', secondary: 'Quads, back, grip',
  start: 'Stand with the kettlebell on the floor between your feet, feet about shoulder width.',
  steps: ['Push your hips back and take the handle with both hands.', 'Brace, back flat, and stand up tall.', 'Lower it to the floor the same way, slowly.'],
  breath: 'In before you lift, out as you stand.', mistakes: ['Rounding your back', 'Lifting with your arms', 'Swinging the weight'],
  safety: 'Check that the handle is screwed on fully and no plate can move. This handle is for slow lifts only, never for swings.', easier: 'glute_bridge', harder: 'kit_rdl', alts: ['kit_rdl', 'backpack_rdl'] });
add('single_leg_rdl', 'Single-leg Romanian deadlift', 'Hip hinge', {
  level: 3, side: true, primary: 'Hamstrings, glutes', secondary: 'Balance, core',
  start: 'Stand on one leg with the knee soft.',
  steps: ['Tip forward as your back leg lifts.', 'Keep your hips square to the floor.', 'Return without rushing.'],
  breath: 'In as you tip, out as you stand.', mistakes: ['Hips opening', 'Rounding your back'],
  safety: 'Touch a wall for balance.', easier: 'backpack_rdl', alts: ['backpack_rdl', 'single_leg_bridge'] });

// Core
add('farmer_hold', 'Two-dumbbell hold', 'Core', {
  level: 2, type: 'hold', load: true, hands: 2, equip: ['kit'], primary: 'Deep core, grip', secondary: 'Upper back, shoulders',
  start: 'Put a dumbbell on the floor beside each foot. Lift both with your legs and stand tall.',
  steps: ['Pull your shoulders down and back.', 'Keep your ribs over your hips and look ahead.', 'Hold still, then set both down with a flat back.'],
  breath: 'Slow, steady breaths.', mistakes: ['Leaning back', 'Shrugging', 'Dropping the weights'],
  safety: 'Check all four collars, and keep your feet clear. Set them down before your grip gives out.', easier: 'plank', alts: ['side_plank', 'plank'] });
add('plank', 'Forearm plank', 'Core', {
  level: 1, type: 'hold', primary: 'Deep core', secondary: 'Shoulders, glutes',
  start: 'Elbows under your shoulders, body straight.',
  steps: ['Squeeze your glutes.', 'Pull your ribs toward your hips.', 'Hold a hard, clean position.'],
  breath: 'Short, steady breaths.', mistakes: ['Hips sagging', 'Holding your breath'],
  safety: 'A hard 40 seconds beats a loose 2 minutes.', harder: 'shoulder_tap', alts: ['dead_bug', 'side_plank'] });
add('shoulder_tap', 'Plank shoulder tap', 'Core', {
  level: 2, side: true, primary: 'Core, shoulders', secondary: 'Chest, glutes',
  start: 'Push-up position with your feet wide.',
  steps: ['Lift one hand and touch the opposite shoulder.', 'Keep your hips still.', 'Switch sides slowly.'],
  breath: 'Breathe out on each tap.', mistakes: ['Hips rocking', 'Rushing'], safety: 'Widen your feet if you wobble.', easier: 'plank', alts: ['plank'] });
add('side_plank', 'Side plank', 'Core', {
  level: 2, type: 'hold', side: true, primary: 'Obliques', secondary: 'Shoulders, hips',
  start: 'Lie on your side with your elbow under your shoulder.',
  steps: ['Stack your feet.', 'Lift your hips until your body is straight.', 'Hold still.'],
  breath: 'Steady breaths.', mistakes: ['Hips dropping', 'Rolling forward'], safety: 'Bend your bottom knee to make it easier.', easier: 'plank', alts: ['plank', 'dead_bug'] });
add('dead_bug', 'Dead bug', 'Core', {
  level: 1, side: true, primary: 'Deep core', secondary: 'Hip flexors',
  start: 'Lie on your back, arms up, knees over your hips.',
  steps: ['Press your lower back into the floor.', 'Reach one arm back and the opposite leg out.', 'Return and switch.'],
  breath: 'Out as you reach.', mistakes: ['Lower back lifting', 'Moving too fast'], safety: 'Reach only as far as your back stays flat.', harder: 'hollow_hold', alts: ['plank', 'bird_dog'], video: ['g_BYB0R-4Ws', "Children's Hospital Colorado"] });
add('bird_dog', 'Bird dog', 'Core', {
  level: 1, side: true, primary: 'Back, core', secondary: 'Glutes, shoulders',
  start: 'On your hands and knees.',
  steps: ['Reach one arm forward and the opposite leg back.', 'Keep your hips level.', 'Pause, then switch.'],
  breath: 'Out as you reach.', mistakes: ['Arching your back', 'Leaning to one side'], safety: 'Keep your neck long.', alts: ['dead_bug'] });
add('hollow_hold', 'Hollow hold', 'Skill', {
  level: 3, type: 'hold', primary: 'Abs', secondary: 'Hip flexors, shoulders',
  start: 'Lie on your back with your lower back pressed down.',
  steps: ['Lift your shoulders and legs a little.', 'Reach your arms past your ears.', 'Bend your knees if your back lifts.'],
  breath: 'Small, steady breaths.', mistakes: ['Lower back lifting', 'Neck straining'], safety: 'End the hold when your back lifts.', easier: 'dead_bug', alts: ['dead_bug', 'plank'], video: ['HAfUt2Cco74', 'Zack Henderson', 15, 22] });

add('reverse_crunch', 'Reverse crunch', 'Core', {
  level: 2, primary: 'Abs', secondary: 'Hip flexors',
  start: 'Lie on your back, arms by your sides, knees bent and lifted over your hips.',
  steps: ['Press your lower back into the floor.', 'Curl your hips off the floor and bring your knees toward your chest.', 'Lower slowly until your hips touch down.'],
  breath: 'Out as you curl up.', mistakes: ['Swinging your legs', 'Pushing hard with your hands', 'Dropping back down'],
  safety: 'Keep it small and slow. Stop if you feel it in your lower back.', easier: 'dead_bug', harder: 'hollow_hold', alts: ['dead_bug', 'plank'] });

// Skill and athletic
add('frog_stand', 'Frog stand', 'Skill', {
  level: 2, type: 'hold', primary: 'Shoulders, balance', secondary: 'Core, wrists',
  start: 'Squat with your hands on the floor, knees resting on your elbows. Pillow in front of you.',
  steps: ['Spread your fingers.', 'Lean forward slowly.', 'Lift one foot, then the other.'],
  breath: 'Keep breathing.', mistakes: ['Looking back at your feet', 'Jumping into it'], safety: 'Warm up your wrists. Keep the pillow in place and the space clear.', easier: 'pike_hold', harder: 'wall_plank', alts: ['pike_hold'], video: ['fAg1ZlngaMo', 'School of Calisthenics', 48, 78] });
add('balance_stand', 'Single-leg balance', 'Skill', {
  level: 1, type: 'hold', side: true, primary: 'Ankles, balance', secondary: 'Calves, hips, posture',
  start: 'Stand tall beside a wall with bare feet. Lift one knee to about hip height.',
  steps: ['Spread your toes and press the whole foot into the floor.', 'Stand tall with your hips level and your eyes on one spot.', 'Turn your head slowly from side to side when it feels easy.'],
  breath: 'Slow, steady breaths.', mistakes: ['Hip dropping to one side', 'Locking the knee', 'Looking at your feet'], safety: 'Stay within reach of the wall and clear the floor around you.', alts: ['calf_raise'] });
add('wall_plank', 'Low wall plank', 'Skill', {
  level: 3, type: 'hold', primary: 'Shoulders, core', secondary: 'Triceps, glutes',
  start: 'Push-up position with your feet against a solid wall.',
  steps: ['Walk your feet up to about hip height, no higher.', 'Push the floor away with straight arms.', 'Walk down before you are tired.'],
  breath: 'Steady breaths.', mistakes: ['Arched back', 'Going too high too soon'], safety: 'Bare feet or grippy shoes. Do not go vertical while training alone.', easier: 'pike_hold', alts: ['pike_hold', 'plank'] });
add('squat_jump', 'Soft-landing squat jump', 'Athletic', {
  level: 2, primary: 'Quads, glutes, calves', secondary: 'Landing control',
  start: 'Feet hip width on a floor that is not slippery.',
  steps: ['Dip a little and jump.', 'Land quietly with bent knees.', 'Stand still for a second before the next one.'],
  breath: 'Out as you jump.', mistakes: ['Knees falling in on landing', 'Loud landings'], safety: 'Quality over height. Swap for calf raises if noise is a problem.', easier: 'calf_raise', alts: ['calf_raise', 'squat'] });
add('high_knees', 'High-knee march', 'Athletic', {
  level: 1, side: true, primary: 'Hip flexors', secondary: 'Calves, core', start: 'Stand tall.',
  steps: ['Drive one knee to hip height.', 'Swing the opposite arm.', 'Switch with a quick, quiet step.'], breath: 'Natural rhythm.',
  mistakes: ['Leaning back', 'Slapping the floor'], safety: 'March instead of running if you need to stay quiet.', alts: ['calf_raise'] });

// Mobility
const mob = (id, name, primary, start, steps, o = {}) => add(id, name, 'Mobility', { level: 1, type: 'hold', primary, secondary: 'General mobility', start, steps, breath: 'Slow breaths, longer on the way out.', mistakes: ['Forcing the range', 'Holding your breath'], safety: 'You should feel a mild stretch, never sharp pain.', ...o });
mob('cat_cow', 'Cat-cow', 'Spine', 'On your hands and knees.', ['Round your back gently.', 'Let your stomach drop and look slightly forward.', 'Move slowly between the two.']);
mob('arm_circles', 'Arm circles', 'Shoulders', 'Stand tall with your arms long.', ['Make slow, large circles.', 'Change direction halfway.']);
mob('hip_flexor', 'Half-kneeling hip stretch', 'Hip flexors', 'One knee on a folded towel, other foot in front.', ['Squeeze the glute of your back leg.', 'Shift forward slightly without arching.'], { side: true });
mob('deep_squat_hold', 'Deep squat hold', 'Hips, ankles', 'Feet a bit wider than your shoulders.', ['Sink into a deep squat, holding a door frame if needed.', 'Keep your heels down and chest up.']);
mob('hamstring_stretch', 'Standing hamstring fold', 'Hamstrings', 'Stand with your knees soft.', ['Push your hips back and fold.', 'Let your head hang.']);
mob('child_pose', "Child's pose", 'Back, lats', 'Kneel and sit back on your heels.', ['Reach your arms forward.', 'Let your chest sink.']);
mob('chest_stretch', 'Wall chest stretch', 'Chest, front shoulders', 'Stand beside a wall with your palm on it behind you.', ['Turn your chest away from the wall.', 'Keep your shoulder down.'], { side: true });

// Demonstrations by other people. Stills were checked against each exercise; the videos start by themselves unless that is turned off in Settings.
for (const [id, v] of Object.entries({incline_push_up: ['y8I66lWtNB8', 'Born Fitness'], y_raise: ['w1AWGKubE5U', 'Performance Course'], plank: ['fE6rctLE6QU', 'Project Drop'], single_leg_bridge: ['3NXv0Nany-Q', 'Orillia Sports Medicine And Rehabilitation'], floor_pulldown: ['Bq6Fakvq9Uo', 'Built With Akash'], reverse_lunge: ['xrPteyQLGAo', 'PureGym'], backpack_curl: ['6CsddTE-ZIk', 'HealthWala Fitness'], side_plank: ['44ND4bOB-T0', 'National Academy of Sports Medicine'], squat_jump: ['VLU36KkOCQ0', 'ACTIV PT'], lateral_raise: ['YGYAmzCwx0k', 'BSU Strength & Conditioning'], reverse_crunch: ['nYcE7-Dhpzk', 'Born Fitness'], close_push_up: ['XARFPzMnEJU', 'Live Lean TV'], calf_raise: ['Wh8EXjjr6JU', 'Horton Barbell'], towel_row: ['wxuiR5bFSCs', 'Chris Brake']})) E.find(e => e.id === id).video = v;
// Clips with the white figure and lit muscles: id, channel, start and end in seconds (0 = whole video), note.
for (const [id, v] of Object.entries({
  push_up: ['IZbDdTZMe5Y', 'MoveQuest', 304, 335],
  incline_push_up: ['v0IEAQWQgLI', 'Fit3d WORKOUT', 608, 642],
  close_push_up: ['v0IEAQWQgLI', 'Fit3d WORKOUT', 409, 442, 'Shown on the floor. Use the chair, as in the steps.'],
  decline_push_up: ['hEVtzq0ilWc', 'Courage Of Fitness'],
  shoulder_tap: ['IZbDdTZMe5Y', 'MoveQuest', 352, 384],
  pike_push_up: ['WVYkIlM2M9g', 'Muscle & Motion', 12, 30],
  backpack_row: ['xIjW4nmaIOo', 'Planfit', 0, 0, 'Shown with a dumbbell. Your backpack moves the same way.'],
  backpack_curl: ['0of7q0ZQyK8', 'Muscle Motion', 2, 16, 'Shown with dumbbells. Hold the backpack handle with both hands instead.'],
  lateral_raise: ['mr2Ep0sSCIY', 'AOVALO', 0, 0, 'Shown with dumbbells. Your bottles move the same way.'],
  squat: ['IZbDdTZMe5Y', 'MoveQuest', 14, 46],
  backpack_squat: ['MTQFVOC8Weg', 'AOVALO', 0, 0, 'Shown with a kettlebell. Hug the backpack instead.'],
  split_squat: ['9NsKl_mkTSU', 'AOVALO'],
  reverse_lunge: ['RwVXSUmiXAo', 'AOVALO', 0, 0, 'Shown with dumbbells. You do it without weight.'],
  calf_raise: ['IZbDdTZMe5Y', 'MoveQuest', 208, 240],
  glute_bridge: ['IZbDdTZMe5Y', 'MoveQuest', 688, 720],
  single_leg_bridge: ['qWACnGbV4jA', 'Dance Cube', 14, 34],
  backpack_rdl: ['arXn26gvD00', 'Planfit', 0, 0, 'Shown with a barbell. Your backpack moves the same way.'],
  single_leg_rdl: ['TIM7o_aoCSc', 'AOVALO'],
  plank: ['TMDNkluz0EA', 'MoveQuest', 440, 472],
  dead_bug: ['TMDNkluz0EA', 'MoveQuest', 200, 232],
  reverse_crunch: ['TMDNkluz0EA', 'MoveQuest', 248, 280],
  bird_dog: ['nKa0sbzsqXU', 'AOVALO'],
  squat_jump: ['2WDB_BKNkBg', 'AOVALO'],
  high_knees: ['IZbDdTZMe5Y', 'MoveQuest', 255, 286],
  arm_circles: ['zJ1gzUnvXM0', 'AOVALO'],
  cat_cow: ['uy2Kbt0B8a0', 'AOVALO'],
  hip_flexor: ['u4ilBEnreFU', 'AOVALO'],
  chest_stretch: ['V5fZHVzQyxI', 'AOVALO'],
  child_pose: ['MvePA2owfqw', 'AOVALO'],
  dumbbell_row: ['xIjW4nmaIOo', 'Planfit'],
  kit_goblet_squat: ['MTQFVOC8Weg', 'AOVALO', 0, 0, 'Shown with a kettlebell. Hold one dumbbell upright instead.'],
  kit_rdl: ['arXn26gvD00', 'Planfit', 0, 0, 'Shown with a barbell. Hold one dumbbell in both hands instead.'],
  kit_curl: ['0of7q0ZQyK8', 'Muscle Motion', 2, 16, 'Shown with two dumbbells. Do one arm at a time.'],
  bar_rdl: ['arXn26gvD00', 'Planfit'],
  bar_curl: ['0of7q0ZQyK8', 'Muscle Motion', 2, 16, 'Shown with dumbbells. Hold the long bar with both hands instead.'],
  handle_push_up: ['IZbDdTZMe5Y', 'MoveQuest', 304, 335, 'Shown on the floor. Hold the handles instead.'],
  kit_split_squat: ['9NsKl_mkTSU', 'AOVALO', 0, 0, 'Same movement. Hold one dumbbell upright at your chest.']
})) E.find(e => e.id === id).video = v;
// Muscles lit up on the figure, by exercise. Also used to count weekly sets per area.
export const MUSCLES = { push_up: 'chest triceps', incline_push_up: 'chest triceps', close_push_up: 'triceps chest', backpack_push_up: 'chest triceps', decline_push_up: 'chest triceps shoulder', floor_press: 'chest triceps', pike_push_up: 'shoulder triceps', pike_hold: 'shoulder', towel_row: 'back biceps', backpack_row: 'back biceps', dumbbell_row: 'back biceps', floor_pulldown: 'back', chin_up_negative: 'back biceps', chin_up: 'back biceps', y_raise: 'back shoulder', backpack_curl: 'biceps', lateral_raise: 'shoulder', squat: 'quads glutes', backpack_squat: 'quads glutes', kit_goblet_squat: 'quads glutes', kit_split_squat: 'quads glutes', kit_curl: 'biceps', kit_rdl: 'hams glutes', bar_rdl: 'hams glutes', bell_deadlift: 'glutes hams', bell_squat: 'quads glutes', farmer_hold: 'abs', bar_row: 'back biceps', bar_curl: 'biceps', handle_push_up: 'chest triceps', split_squat: 'quads glutes', reverse_lunge: 'quads glutes', bulgarian_split_squat: 'quads glutes', calf_raise: 'calves', single_leg_calf_raise: 'calves', glute_bridge: 'glutes hams', single_leg_bridge: 'glutes hams', hamstring_slide: 'hams glutes', backpack_rdl: 'hams glutes', single_leg_rdl: 'hams glutes', plank: 'abs', shoulder_tap: 'abs shoulder', side_plank: 'obliques', dead_bug: 'abs', bird_dog: 'lowback glutes', hollow_hold: 'abs', reverse_crunch: 'abs', frog_stand: 'shoulder abs', balance_stand: 'calves', wall_plank: 'shoulder abs', squat_jump: 'quads glutes calves', high_knees: 'quads', cat_cow: 'lowback', arm_circles: 'shoulder', hip_flexor: 'quads', deep_squat_hold: 'quads', hamstring_stretch: 'hams', child_pose: 'back', chest_stretch: 'chest' };
export const AREAS = [['shoulders', 'Shoulders', 'Rounded front, side and back', ['shoulder']], ['back', 'Back', 'Width and an upright posture', ['back']], ['chest', 'Chest', 'Broad, level with the back', ['chest']], ['arms', 'Arms', 'In proportion, front and back', ['biceps', 'triceps']], ['abs', 'Abs', 'A steady middle, front and sides', ['abs', 'obliques']], ['legs', 'Legs', 'The base: thighs, hips and calves', ['quads', 'glutes', 'hams', 'calves']]];
export const EXERCISES = E;
export const EX = Object.fromEntries(E.map(e => [e.id, e]));
export const EQUIPMENT = { chair: 'Sturdy chair or bench', backpack: 'Backpack', towel: 'Strong towel', pullup_bar: 'Mounted pull-up bar', kit: '15 kg weight kit', long_bar: 'Kit: long bar', kettle: 'Kit: kettlebell rod and handle', handles: 'Kit: push-up handles' };
