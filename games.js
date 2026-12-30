/* The game card. The Studio reads everything about a game from here.
   For a new NESSS game: write a new card like this one, and give it the same kind of moments. */
export const GAME = {
  id: 'racepod', name: ['Race', 'Pod'], soon: 'Coming soon to iPhone and Android',
  /* songs that jump from quiet to loud, and the second of that jump. All CC0, see a/MUSIC.txt */
  songs: [['v32', 25.29], ['v51', 22.38], ['v44', 22.5], ['v54', 5.94], ['v31', 11.87], ['v52', 12.56], ['v55', 32.62], ['v53', 10.91], ['v35', 33.02], ['v21', 44.09]],
  /* each kind of scene: how strong it is, seconds before and after, the words on it, and why people watch it */
  scenes: {
    lock: { w: 42, pre: 0.8, post: 0.35, say: 'MISSILE!', name: 'A missile hunts me', why: 'You see the danger before it hits, so you wait for the end.' },
    eat: { w: 40, pre: 0, post: 0, say: 'IT EATS THE LAST ONE', name: 'The monster eats the last one', why: 'The strongest rule of the game: the last one gets eaten.' },
    front: { w: 24, pre: 0, post: 0, name: 'The pod from the front, with the monster behind', why: 'You see the danger that the player can’t see.' },
    low: { w: 17, pre: 0, post: 0, name: 'Full speed from close', why: 'It feels very fast.' },
    lose: { w: 40, pre: 2.4, post: 1.5, say: 'GAME OVER', name: 'The race is lost', why: 'People stay to see how it goes wrong.' },
    sp: { w: 36, pre: 1.0, post: 2.4, name: 'Special move', why: 'A big surprise that fills the screen.' },
    hit: { w: 34, pre: 1.3, post: 0.15, say: 'ONE LESS', name: 'My rocket hits a rival', why: 'Aim, shot, explosion. The result is clear in one look.' },
    mon: { w: 26, pre: -0.15, post: -0.1, say: 'STILL BEHIND ME', name: 'The monster', why: 'The monster is the face of the game.' },
    ko: { w: 26, pre: 1.2, post: 1.0, say: 'BOOM', name: 'Shooting pods', why: 'Aim, shot, explosion.' },
    ob: { w: 0, pre: 1.4, post: 0.9, name: 'A danger on the road', why: 'A big danger with a very small way out.' },
    win: { w: 20, pre: 1.8, post: 1.2, say: 'FINISH!', name: 'The finish line', why: 'A happy end.' },
    near: { w: 15, pre: 1.2, post: 0.8, say: 'SO CLOSE', name: 'A near miss', why: 'It almost goes wrong.' },
  },
};
