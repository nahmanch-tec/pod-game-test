/* The words for the videos. A hook is used only when the scene is really in the clip. [when, small words, BIG WORDS] */
export const HOOKS = [
  ['mon', 'Finish last…', 'IT EATS YOU'], ['mon', 'Do NOT', 'LOOK BACK'], ['mon', 'It only wants', 'THE LAST ONE'], ['mon', 'Something is', 'BEHIND ME'], ['mon', 'You can’t stop.', 'IT NEVER DOES'], ['mon', 'Rule number 1:', 'DON’T BE LAST'], ['mon', 'It is very big.', 'AND VERY HUNGRY'], ['mon', 'Imagine this', 'BEHIND YOU'],
  ['ko3', 'They were', 'IN MY WAY'], ['ko3', 'Nobody', 'PASSES ME'], ['ko3', 'Sorry…', 'NOT SORRY'], ['ko3', 'I came first.', 'THEY DIDN’T'], ['ko1', 'Goodbye', 'FRIEND'], ['ko1', 'He should have', 'MOVED'], ['ko1', 'Traffic?', 'NOT ANYMORE'], ['ko4', 'Count how many', 'I TAKE OUT'], ['ko2', 'Racing is easy.', 'JUST SHOOT'],
  ['storm', '8 missiles.', 'WHY NOT?'], ['storm', 'One button.', '8 MISSILES'], ['dragon', 'My pod has', 'TWO DRAGONS'], ['dragon', 'Dragon', 'MODE ON'], ['bass', 'When the', 'BASS DROPS'], ['wing', 'My pod can', 'FLY'], ['wing', 'Wait for', 'THE WINGS'], ['sp', 'Never press', 'THE GOLD BUTTON'], ['sp', 'What does this', 'BUTTON DO?'],
  ['near3', 'How did I', 'SURVIVE THIS?'], ['near3', 'That was', 'TOO CLOSE'], ['near2', 'My heart', 'STOPPED'], ['near1', 'Watch my', 'LEFT AND RIGHT'], ['near4', 'So many ways', 'TO CRASH'], ['near2', 'One second later', 'AND I’M OUT'],
  ['serp', 'Wait for the', 'SEA MONSTER'], ['claw', 'Giant claws', 'FROM THE SKY'], ['fist', 'The mountain', 'FIGHTS BACK'], ['meteor', 'The sky is', 'FALLING'], ['bolt', 'Racing in a', 'STORM'], ['twist', 'Straight into', 'A TORNADO'], ['hole', 'The floor is', 'GLASS'], ['cru', 'Buildings that', 'CLOSE ON YOU'], ['jaw', 'This cave', 'HAS TEETH'], ['disc', 'Find the hole', 'OR CRASH'], ['ham', 'Who put this', 'ON THE ROAD?'], ['gear', 'Giant gears.', 'TINY GAP'], ['bats', 'Crystal bats', 'EVERYWHERE'],
  ['lose', 'I was doing', 'SO WELL…'], ['lose', '1 mistake', '= GAME OVER'], ['lose', 'Watch until', 'IT GETS ME'], ['win', 'Somehow', 'I MADE IT'], ['any', 'Don’t blink on', 'LEVEL #L'], ['any', 'Level #L is', 'NOT NORMAL'], ['any', 'Can you beat', 'LEVEL #L?'],
  ['mon', 'Guess what is', 'RIGHT BEHIND ME'], ['mon', 'That sound?', 'IT’S HUNGRY'], ['mon', 'Slow pods', 'GET EATEN'], ['mon', 'Never be', 'NUMBER 6'], ['mon', 'It never gets', 'TIRED'], ['mon', 'My mirror shows', 'A MONSTER'], ['mon', 'Why I never', 'SLOW DOWN'], ['mon', 'This is why', 'I DRIVE FAST'], ['mon', 'Big wheel.', 'BIGGER TEETH'], ['mon', 'It already ate', 'THE LAST GUY'], ['mon', 'Everyone runs', 'FROM THIS'], ['mon', 'One rule:', 'KEEP MOVING'],
  ['ko1', 'Bye bye', 'BUDDY'], ['ko1', 'Wrong lane,', 'MY FRIEND'], ['ko1', 'He blinked.', 'BIG MISTAKE'], ['ko1', 'Out of', 'MY ROAD'], ['ko1', 'One less', 'TO WORRY ABOUT'], ['ko1', 'He was fast.', 'NOT FAST ENOUGH'],
  ['ko2', 'Two pods.', 'ZERO MERCY'], ['ko2', 'Knock knock.', 'BOOM'], ['ko2', 'First you see them', 'THEN YOU DON’T'],
  ['ko3', 'Clean road', 'IN 3 SECONDS'], ['ko3', 'Too many cars?', 'FIXED IT'], ['ko3', 'I asked nicely', 'NOBODY MOVED'], ['ko3', 'Rush hour', 'IS OVER'], ['ko3', 'They laughed', 'AT MY POD'], ['ko3', 'The road is', 'MINE NOW'],
  ['ko4', 'This got', 'OUT OF HAND'], ['ko4', '5 rivals.', 'ALL GONE?'], ['ko4', 'I may need', 'MORE BULLETS'], ['ko4', 'Total', 'CHAOS MODE'], ['ko4', 'Nobody left', 'TO RACE'],
  ['storm', 'Watch the sky.', 'MISSILE STORM'], ['storm', 'Two boxes.', '8 SURPRISES'], ['storm', 'When you press', 'THE BIG BUTTON'],
  ['dragon', 'These dragons', 'BITE'], ['dragon', 'Two dragons.', 'ONE PILOT'], ['dragon', 'Do not wake', 'THE DRAGONS'],
  ['bass', 'Music too loud?', 'MOVE'], ['bass', 'My speakers', 'ARE WEAPONS'], ['bass', 'Turn it up.', 'WAY UP'],
  ['wing', 'Wings out.', 'GUNS ON'], ['wing', 'Pods don’t fly.', 'WATCH THIS'], ['wing', 'The night has', 'WINGS'],
  ['sp', 'I saved this', 'FOR LAST'], ['sp', 'Special move', 'INCOMING'], ['sp', 'And then I pressed', 'THIS'],
  ['near1', 'Blink and', 'YOU CRASH'], ['near1', 'Millimeters', 'FROM DISASTER'],
  ['near2', 'I felt', 'THE WIND'], ['near2', 'Not today.', 'NOT TODAY'], ['near2', 'Too close', 'FOR COMFORT'],
  ['near3', 'Breathe in.', 'SQUEEZE THROUGH'], ['near3', 'Pure luck', 'OR PURE SKILL?'], ['near3', 'My hands are', 'SHAKING'],
  ['near4', 'Zero room', 'FOR MISTAKES'], ['near4', 'Left. Right.', 'PRAY'], ['near4', 'No brakes.', 'NO PROBLEM'],
  ['serp', 'It came out of', 'THE WATER'],
  ['claw', 'Something grabs', 'THE ROAD'],
  ['fist', 'Stone fists.', 'NO WARNING'],
  ['meteor', 'Dodge the', 'FALLING STARS'],
  ['bolt', 'Lightning hits', 'THE ROAD'],
  ['twist', 'Who ordered', 'A TORNADO?'],
  ['hole', 'Don’t look', 'DOWN'], ['hole', 'Glass road.', 'ONE HOLE'],
  ['cru', 'The walls', 'ARE MOVING'], ['cru', 'Two buildings.', 'ONE GAP'],
  ['jaw', 'Don’t get', 'CHEWED'],
  ['disc', 'One hole.', 'ONE CHANCE'],
  ['iris', 'It opens.', 'IT CLOSES'],
  ['ham', 'Wrecking ball', 'VS MY POD'], ['ham', 'Swing.', 'DUCK. GO.'],
  ['gear', 'Do not touch', 'THE GEARS'],
  ['bats', 'Wrong cave,', 'WRONG TIME'],
  ['tower', 'A whole building', 'IS FALLING'], ['tower', 'That tower', 'IS NOT STABLE'],
  ['fan', 'Straight into', 'A GIANT FAN'],
  ['split', 'This building', 'OPENS UP'],
  ['shard', 'Everything here', 'IS SHARP'],
  ['ball', 'Rolling balls.', 'NO BRAKES'], ['ball', 'Bowling,', 'BUT I’M THE PIN'],
  ['rev', 'Spinning doors', 'AT FULL SPEED'],
  ['slab', 'Falling walls.', 'KEEP GOING'],
  ['stal', 'The roof is', 'COMING DOWN'],
  ['geyser', 'Water rockets', 'EVERYWHERE'],
  ['whirl', 'Spinning blades.', 'WHY?'],
  ['grow', 'The road is', 'GROWING TEETH'],
  ['mine', 'Mines on', 'THE ROAD?!'],
  ['lose', 'It ends', 'BADLY'], ['lose', 'Pain in', 'FULL SPEED'], ['lose', 'Almost.', 'ALMOST'], ['lose', 'And then', 'I MESSED UP'],
  ['win', 'Last second', 'FINISH'], ['win', 'Everyone chased me.', 'I WON'], ['win', 'From start', 'TO GLORY'],
  ['any', 'Welcome to', 'LEVEL #L'], ['any', 'Try to keep up.', 'LEVEL #L'], ['any', 'Nobody told me about', 'LEVEL #L'], ['any', 'Level #L', 'GONE WRONG'], ['any', 'Level #L', 'IN MY HEAD ALL DAY']];
/* the end of the video: the kind, the question, the yellow button */
const Q = ['Could you survive this?', 'What would you do here?', 'Which moment was the craziest?', 'Guns or speed?', 'Which helmet would you wear?', 'Would you shoot or run?', 'How many did I take out?', 'Did you see that coming?', 'Which pod would you fly?', 'Is this level too hard?', 'What scared you the most?', 'Would you look back?', 'Fire pod or shadow pod?', 'How long would you last?', 'Who should I race next?', 'What is missing in this level?', 'Was that luck or skill?', 'Dragon guns or wings?', 'What name for this monster?', 'Would you finish first?', 'Which level next?', 'What should the monster eat next?', 'Day or night race?', 'Would you play this with your family?', 'Is the monster too fast?', 'What would you add?', 'Which color for my pod?', 'Rate this run from 1 to 10', 'Easy or impossible?'].map((q) => ['ask', q, 'TELL ME BELOW']);
const S = [['Who would lose first?', 'SEND IT TO THEM'], ['Your best friend can’t do this', 'SHOW THEM'], ['Know someone always last?', 'SEND IT'], ['Your brother would crash here', 'SHOW HIM'], ['Race me with a friend', 'SHARE IT'], ['Who drives like this?', 'SEND IT TO THEM'], ['Your friend is the monster', 'TELL THEM'], ['Pick your team', 'SHARE IT'], ['Who needs to see this?', 'SEND IT'], ['Your sister would win this', 'SHOW HER'], ['Who screams first?', 'SEND IT'], ['Dare a friend', 'SHARE IT'], ['One friend. One race.', 'SEND IT'], ['Who is always late?', 'SHOW THEM'], ['Your group needs this game', 'SHARE IT'], ['Who would shoot you first?', 'SEND IT TO THEM'], ['Find your rival', 'SHARE IT'], ['Who can beat you?', 'SEND IT'], ['Your friend said it’s easy', 'SHOW THEM'], ['Who is the fastest you know?', 'SEND IT']].map((x) => ['share', ...x]);
const F = [['The game is coming', 'FOLLOW TO PLAY FIRST'], ['Level #N is worse', 'FOLLOW FOR IT'], ['Every level is different', 'FOLLOW'], ['Be there on day 1', 'FOLLOW'], ['More monsters soon', 'FOLLOW'], ['World 3 is coming', 'FOLLOW'], ['We build this game now', 'FOLLOW THE STORY'], ['Don’t miss the launch', 'FOLLOW'], ['Play it before your friends', 'FOLLOW'], ['The next one is crazier', 'FOLLOW'], ['Want to see all 10 levels?', 'FOLLOW'], ['More pods, more guns', 'FOLLOW'], ['Be one of the first players', 'FOLLOW'], ['See how it ends', 'FOLLOW'], ['The monster has no name yet', 'FOLLOW'], ['Almost ready…', 'FOLLOW TO PLAY FIRST'], ['More videos soon', 'FOLLOW'], ['Coming to your phone', 'FOLLOW'], ['You will play this soon', 'FOLLOW'], ['Race with us', 'FOLLOW']].map((x) => ['follow', ...x]);
const C = [['Bet you can’t do better', 'PROVE IT SOON'], ['Finish level #L without a crash', 'CAN YOU?'], ['Beat this run', 'ARE YOU READY?'], ['Survive 60 seconds', 'CAN YOU?'], ['No guns. Only speed.', 'WOULD YOU TRY?'], ['Finish first', 'OR GET EATEN'], ['Only good players pass this', 'ARE YOU ONE?'], ['Play it with one hand', 'CAN YOU?'], ['Never look back', 'CAN YOU DO IT?'], ['Take out all 5 rivals', 'CAN YOU?'], ['Pass every gap', 'READY?'], ['Level #L is waiting', 'READY?'], ['Think you are faster?', 'SHOW ME SOON'], ['Try not to blink', 'DID YOU?'], ['Be first in the world', 'READY?'], ['Win with zero hits', 'POSSIBLE?'], ['Last one gets eaten', 'WILL IT BE YOU?'], ['5 rivals. 1 monster.', 'WOULD YOU WIN?'], ['Would you dare?', 'YES OR NO?'], ['Your turn soon', 'READY?']].map((x) => ['dare', ...x]);
export const CTAS = [...Q, ...S, ...F, ...C];
/* the danger on the road: its name, and how exciting it is */
export const DANGER = { ball: ['ROLLING BALLS', 12], hole: ['GLASS FLOOR', 16], gear: ['GIANT GEARS', 18], cru: ['CLOSING BUILDINGS', 24], tower: ['FALLING TOWER', 24], claw: ['GIANT CLAWS', 28], iris: ['FIND THE HOLE', 18], ham: ['WRECKING BALL', 20], bolt: ['LIGHTNING', 24], twist: ['TORNADO', 24], fan: ['GIANT FAN', 15], split: ['TOWER OPENS', 22], shard: ['CRYSTAL SPIKES', 14], log: ['ROLLING LOGS', 14], bats: ['CRYSTAL BATS', 20], jaw: ['CAVE TEETH', 24], stal: ['FALLING ROCKS', 18], serp: ['SEA MONSTER', 30], geyser: ['WATER ROCKETS', 18], fall2: ['WATERFALL', 12], meteor: ['FALLING STARS', 24], teeth: ['ROAD TEETH', 16], whirl: ['SPINNING BLADES', 18], fist: ['STONE FISTS', 28], disc: ['FIND THE HOLE', 24], grow: ['CRYSTALS GROW', 16], slab: ['FALLING WALLS', 12], rev: ['SPINNING DOORS', 14], pist: ['JUMPING BLOCKS', 14], ray: ['LIGHT BEAMS', 12], mine: ['MINES', 12] };
