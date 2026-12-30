import type { Item } from "./catalog";
import { worded } from "./content";
import { spec } from "./effects/spec";
import { playtime, type Timing } from "./effects/timing";
import { costBrief } from "./cost";
import { reduced } from "./effects/reduced";
import { timingControls } from "./effects/spec";
import { stackBrief, stacks, stackTiming, type Stack } from "./stacks";

type Scale = {
  k: number;
  /** A distance that grows with intensity. */
  px: (n: number) => string;
  /** Any other value that grows with intensity. */
  n: (n: number) => number;
  /** Where a value ends up when intensity scales only its change. */
  to: (start: number, change: number) => number;
  /** For effects where intensity sets how much of the whole motion plays. */
  range: string;
};
const round = (n: number) => +n.toFixed(2);
const scale = (k: number): Scale => ({
  k,
  px: (n) => round(n * k) + "px",
  n: (n) => round(n * k),
  to: (start, change) => round(start + change * k),
  range: k === 1 ? "" : ` Play the motion to ${round(k * 100)}% of that range.`,
});

// Every number here comes from the matching component in effects/patterns.tsx,
// at its 320x190 design size. Update both together.
const details: Record<string, (s: Scale) => string> = {
  // Hover interactions
  books: ({ px, k }) =>
    `Arrange seven upright spines at 24px intervals. Offset neighbors by ${px(14)} each away from the active spine, lift it by an additional ${px(16)} and add ${(6 * k).toFixed(1)}° of rotation.`,
  magnet: ({ k }) =>
    `Translate a 146×50px pill by ${(45 * k).toFixed(1)}% of the horizontal and ${(50 * k).toFixed(1)}% of the vertical pointer offset from center.`,
  expand: ({ to, px }) =>
    `Widen a 44px-tall pill from 46px to ${to(46, 104)}px. Keep a 23px plus sign visible and unclip a one-line label beside it from 0 to ${px(104)} wide.`,
  tilt: ({ n }) =>
    `Give a 184×114px gradient card 420px of perspective. Per pixel of pointer offset from center, rotate it ${n(0.24)}° around Y horizontally and ${n(-0.35)}° around X vertically. Slide a soft white highlight across the card in the pointer direction.`,
  spot: ({ n }) =>
    `Cut a 38px-radius circular window into a 190×114px dark card to show orange concentric rings spaced 6px apart. Per pixel of pointer offset, move the window by ${n(0.45)}% of the card width and ${n(0.78)}% of its height.`,
  glow: ({ n }) =>
    `Paint a 95px-radius violet radial gradient that fades into a 190×114px charcoal card. Per pixel of pointer offset, move its center by ${n(0.45)}% of the card width and ${n(0.75)}% of its height.`,
  direction: ({ range }) =>
    `Cover a 190×114px landscape with a lime label layer. Start it 190px outside for left and right entries or 114px outside for top and bottom, and slide it to center. Pick the edge at pointer entry by comparing horizontal offset ÷ 160 with vertical offset ÷ 95, and send the layer back out of that same edge on leave.${range}`,
  curtain: () =>
    "Clip a landscape to a 182×114px frame. Retract its cover upward from the bottom.",
  underline: ({ n }) =>
    `Set the link in 28px italic serif. Grow a 2px orange rule, 5px below the text, from 0 to ${n(100)}% of the text width with its left end fixed.`,
  elastic: ({ to }) =>
    `Scale a 126×44px lime pill to ${to(1, 0.31)} horizontally and ${to(1, -0.19)} vertically. Follow 1 − e^(−5t) × cos(14t) so it overshoots and wobbles before resting at that size.`,
  dock: ({ to }) =>
    `Weight five icons by a Gaussian falloff with a 40px radius. Peak scale is ${to(1, 0.55).toFixed(2)}.`,
  perspective: ({ n }) =>
    `Rotate a 148×96px panel to ${n(-64)}° around Y with its transform origin on the left edge and 390px of perspective, so the right edge swings toward the viewer like a door.`,

  // Physics
  spring: () =>
    "Display the displacement curve and track it with a moving dot.",
  inertia: ({ to }) =>
    `Slide a 38px glossy violet ball along a 227×3px track, from 100px left of center to ${to(-100, 200)}px. While dragging, map the pointer position across the full width to the ball position on the track. On release, carry it on by 180ms of its release velocity and let it ease to a stop.`,
  momentum: ({ n, range }) =>
    `Hang five 26px gold balls side by side, touching, on 91px strings. Swing only the outer two: the first follows the positive half of a cosine up to ${n(56)}° and the last takes the negative half, while the middle three stay still. One pass is a full cycle that starts with the first ball raised.${range}`,
  bounce: ({ px }) =>
    `Drop a 34px orange ball toward a 210×2px floor while it drifts 175px to the right. Set its height to ${px(108)} × |cos(11t)| × (1 − t), which gives four floor contacts with lower rebounds each time.`,
  overshoot: ({ k, n }) =>
    `Move a 37px green ball 140px right onto a 49px translucent target disc. Use an ease-out-back curve, 1 + ${round(1 + 2 * k)}(t − 1)³ + ${n(2)}(t − 1)², which passes the target by about ${round((560 * (2 * k) ** 3) / (27 * (2 * k + 1) ** 2))}px and then returns to it.`,
  anticipate: ({ px }) =>
    `Send a 49px blue ball 143px to the right along an arc 41px high. Subtract a ${px(46)} half-sine from its horizontal position so it hangs back at the start and then rushes forward.`,
  follow: ({ range }) =>
    `Line up seven balls that grow from 11px to 35px. Move each one 188px to the right with the largest in front. Start each smaller ball 6% of the duration after the one ahead and give every ball half the duration to travel.${range}`,
  squash: ({ px }) =>
    `Drop a 52px violet ball by ${px(86)} and bring it back up, following |cos(πt)|. Flatten it to 1.6 × 0.63 at the moment of contact and stretch it to 0.83 × 1.2 halfway through the fall and the rebound. Keep its bottom edge on the floor while it is squashed.`,
  gravity: ({ range }) =>
    `Release five 26px balls set 42px apart. Let each fall 112px with distance proportional to time squared. Start each one 9% of the duration after the previous one and let every fall take 56% of the duration.${range}`,
  collision: ({ range }) =>
    `Move a 29px amber ball at constant speed inside a 190×114px box, starting in the top left corner. Reverse its direction at each wall, 79px from center horizontally and 41px vertically. Complete two horizontal and three vertical round trips per pass.${range}`,
  rubber: ({ k }) =>
    `Pull a 46px blue ball away from a 110px-tall wall with a 7px-thick band stretched behind it. Set the stretch to 100px × (1 − e^(−drag)), so a full 120px drag moves the ball only ${round(100 * (1 - Math.exp(-k)))}px.`,
  float: ({ px, to }) =>
    `Bob a 62×78px violet card, tilted by 12°, ${px(18)} above and below its rest position on one sine cycle per pass. Under it, blur a flat elliptical shadow by 5px and vary its width from ${to(74, 20)}px at the lowest point of the card to ${to(74, -20)}px at the highest.`,
  pendulum: ({ range }) =>
    `Hang a 39px orange ball from a 107px rod and rotate the rod around its top end. Follow a cosine from 61° to -61° and back, so it slows at each end and is fastest at the bottom.${range}`,
  orbit: ({ range }) =>
    `Send a 22px blue satellite once around a visible 190×101px ellipse. Place a 54px glowing amber ball at the center. Position the satellite with cosine × 95px and sine × 50px.${range}`,

  // Layout & transitions
  flip: ({ range }) =>
    `Lay out six 58×50px tiles in a 3×2 grid with 65px columns and 57px rows. Move every tile one place clockwise around the grid. Render the tiles in their final places, offset each back to its old place with a transform and animate that offset to zero.${range}`,
  shared: ({ range }) =>
    `Grow a 42×33px landscape thumbnail into the full 190×114px card. Begin 61px left of and 31px above center, and animate width, height and position together so it covers the text lines behind it. Keep an 11px corner radius throughout.${range}`,
  morph: ({ range }) =>
    `Turn three 61×112px columns set 67px apart into three 196×38px rows set 44px apart. Interpolate the width, height and position of the same three elements without swapping them.${range}`,
  accordion: ({ px, n }) =>
    `Stack two rounded rows in a 206px column with a 6px gap. Open the first by growing its clipped answer from 0 to ${px(31)} tall, which pushes the second row down. Rotate its plus sign by ${n(45)}° at the same time.`,
  stagger: ({ px }) =>
    `Animate five tiles upward by ${px(57)} each. Offset the starts by 12% of the total duration.`,
  stack: ({ range }) =>
    `Spread four 82×108px cards 46px apart in a fan tilted by -25.5°, -8.5°, 8.5° and 25.5°. Gather them until they sit 6px apart with no rotation. Keep each card 4px lower than the one before it.${range}`,
  cards: ({ to }) =>
    `Place three 113px-tall panels in a row with 8px gaps, each 64px wide. Widen the middle one to ${to(64, 78)}px and narrow both neighbors to ${to(64, -39)}px, so the total width never changes.`,
  masonry: ({ range }) =>
    `Pack eight tiles, 31px, 41px or 51px tall, into a 207px-wide layout by always filling the shortest column, with 5px gaps. Compute the packing for three and for four columns, then interpolate the position and width of each tile between the two while its height stays fixed.${range}`,
  reorder: ({ range }) =>
    `Stack three 172×34px rows at 39px intervals, each with a grip icon. Move the first row down by 78px to the end, swinging it 27px to the right midway so it clears the others, and keep it on top. Move the other two up by 39px together.${range}`,
  view: ({ range }) =>
    `Stack two 190×114px screens, one with text lines and one with a landscape. Fade the first from 1 to 0 opacity while the second goes from 0 to 1. Move nothing.${range}`,
  container: ({ range }) =>
    `Grow a 46px round lime button into a 197×116px dialog. Reduce its corner radius from 23px to 14px and move it from 75px right of and 41px below center to the middle. Swap the plus icon for the message label once 60% of the growth is done.${range}`,
  filter: ({ range }) =>
    `Lay out six 56×53px tiles in a 3×2 grid with 63px columns and 60px rows. Shrink every second tile to scale 0. At the same time slide the three survivors together into one centered row, 63px apart.${range}`,
  standard: ({ to }) =>
    `Put two 113px-tall panels in a 204px-wide row with an 8px gap. Widen the first from 95px to ${to(95, 65)}px. Let the second fill what remains, so it shrinks from 101px to ${to(101, -65)}px through layout rather than its own animation.`,

  insert: ({ px }) =>
    `Stack three 190×34px rows 38px apart. Move the rows down by ${px(19)} to open a gap at the top, keeping the list centered. In that gap, scale a new light green row from 0.9 to 1, lower its start by 12px and fade it in only over the last 60% of the time. Play the same motion backward to remove it.`,

  // Scroll
  parallax: ({ px }) =>
    `Sample six mountain contours at offsets of ${[1, 2, 3, 4, 5, 6].map((i) => px(25.2 * i)).join(", ")}.`,
  reveal: ({ range }) =>
    `Place three 62×78px tiles 71px apart. Raise each by 57px and fade it from 0.22 to 1 opacity. Give each tile its own third of the scroll distance, from left to right, so one finishes before the next begins.${range}`,
  linked: ({ n }) =>
    `Rotate a 98px square tile from 0° to ${n(360)}° in direct proportion to the scroll distance, and turn it back when scrolling up.`,
  sticky: ({ px }) =>
    `Split a 215×132px panel. Keep a chart of four 13px-wide bars fixed on the left and vary each bar height by 27px around 46px as scrolling advances. On the right, scroll four 90×60px captions up by ${px(258)}, 86px apart, so they pass the chart one at a time.`,
  snap: ({ px }) =>
    `Stack four 190×114px panels at 118px intervals inside a window that shows one at a time. Scroll the stack by up to ${px(354)}.`,
  horizontal: ({ px }) =>
    `Line up six 102×124px cards at 111px intervals, starting left of center. Move the whole row left by ${px(444)} as vertical scrolling advances and let the outer cards run past the edges.`,
  sequence: ({ range }) =>
    `Show a 109px moon with a soft glow and slide a 113px dark disc across it in 14px steps, from 112px left to 112px right. Round scroll progress to one of 17 discrete frames so the phase changes in steps, and print the frame number below.${range}`,
  velocity: ({ px }) =>
    `Stack nine lines of 42px bold italic text 51px apart in alternating cream and violet, and scroll them up by ${px(302)}. Skew every line by 0.22° per pixel of wheel movement, limited to 38° either way. Return the skew to 0 when scrolling has paused for 180ms.`,
  pin: ({ range }) =>
    `Scroll seven 204×62px blocks, 73px apart, up by 339px. Move a 27px heading up by 55px until 30% progress, hold it in the center in front of the blocks until 70%, then let it leave with another 55px of upward movement.${range}`,
  depth: ({ k }) =>
    `Nest nine 51×34px outlined rectangles, each 1.56 times the size of the one inside it. Scale the whole set up by a factor of ${round(1.56 ** (3 * k))} around the center so the frames pass the viewer.`,
  progress: ({ n, px }) =>
    `Fix a 5px orange bar to the top of a 190×140px page. Grow it from 0 to ${n(100)}% of the page width while the text below scrolls up by ${px(292)}.`,

  // Typography
  type: () => "Type Motion in bold 48px type beside a blinking orange caret.",
  scramble: ({ range }) =>
    `Set a six-letter word in bold 32px lime monospace. Lock in one correct letter from the left at each sixth of the progress. Until then, cycle every remaining position through the glyphs %$#A+?X8, changing about 31 times per pass.${range}`,
  letters: ({ range }) =>
    `Set a seven-letter word in bold 42px type. Raise each letter by 36px and fade it from 0.2 to 1 opacity. Start each letter 8% of the duration after the previous one and let each take half the duration.${range}`,
  words: ({ range }) =>
    `Set three words in one 28px bold line. Sharpen each from a 5px blur to none, one after another, with a third of the duration each. Keep position and opacity constant.${range}`,
  mask: ({ range }) =>
    `Clip a 42px bold headline to a 51px-tall window with a 2px violet rule along its bottom edge. Move the text up by 45px from below the rule into view, without fading it.${range}`,
  kinetic: ({ range }) =>
    `Set six 42px bold letters in six different colors. Move each one 23px above and below the baseline on a sine wave. Shift the phase by 1 radian per letter and complete one full wave per pass.${range}`,
  variable: ({ to }) =>
    `Animate the weight axis of a 45px violet word from 100 to ${Math.min(900, to(100, 800))} in a variable system font. Change the weight continuously and let the word width follow.`,
  textmorph: ({ px }) =>
    `Center two 53px bold words on top of each other. Fade the first out while the second fades in, and blur both by up to ${px(11)} at the midpoint so their shapes merge. Return to no blur at both ends.`,
  rotate: ({ px }) =>
    `Clip three 42px bold headlines, each in its own color, to a 235×48px window. Stack them 51px apart and move the stack up by ${px(102)} so each passes through in turn.`,
  split: ({ px }) =>
    `Draw a 56px bold word twice and clip one copy to its top half and the other to its bottom half. Slide the top half ${px(31)} to the left and the bottom half ${px(31)} to the right.`,
  liquid: ({ range }) =>
    `Outline a 72px bold word with a 1px light blue stroke. Clip a solid blue copy to a waterline that rises from 13% to 91% of the text height. Shape the surface as a sine wave of about two periods, 6% of the height in amplitude, that travels one full period per pass.${range}`,
  write: ({ range }) =>
    `Draw a cursive signature as a single 202×99px SVG path with a 3px amber stroke and round caps. Normalize the path length to 1 and animate the dash offset from 1 to 0, so the line appears in writing order. Keep a thin, slanted baseline visible under it.${range}`,
  marquee: ({ range }) =>
    `Repeat a word and a star six times in heavy 30px lime type, each copy in a cell exactly 164px wide. Move the row left by one 164px cell so the end of a forward pass looks the same as its start.${range}`,
  count: ({ k }) =>
    `Count from 0 to ${Math.round(12345 * k).toLocaleString("en-US")} in bold 42px type. Round to whole numbers, add thousands separators and use tabular figures so the digits do not shift sideways.`,
  tracking: ({ px }) =>
    `Increase the letter spacing of a 30px bold capitalized word from 0 to ${px(21)}. Add the same amount of padding on the left to offset the space after the last letter and keep the word centered.`,

  ticker: ({ range }) =>
    `Set 7,391 in bold 52px tabular figures inside a 60px-tall window whose top and bottom edges fade out. Give every digit its own vertical strip and roll all of them upward from 2,048, by 15, 13, 15 and 13 places from left to right. Start the last digit first and each one to its left 10% of the duration later, so they all stop one after another.${range}`,
  stream: ({ range }) =>
    `Show Thinking… in 17px type with a light band crossing it for the first 32% of the time. Then fade it out and bring in a 12-word answer, one word after another, each from 0 opacity and a 4px blur to sharp. Reserve the full height of the answer from the start so nothing below it moves. Announce the finished answer once in a polite live region, not word by word.${range}`,

  // 3D & spatial
  layers: ({ px }) =>
    `Project three 99px rounded squares at 45° with vertical scale 0.55. Increase their vertical spacing from 26px by ${px(15)}.`,
  cardflip: ({ k }) =>
    `Rotate the face up to ${180 * k}° and swap content halfway through.`,
  book: ({ n }) =>
    `Hinge an orange cover on the left edge of a 99×131px cream page. Rotate it to ${n(-168)}° around Y with 510px of perspective, so it swings toward the viewer and lies open on the left while the page stays still.`,
  page: ({ n }) =>
    `Turn the right half of a 190×114px cream spread around its center fold to ${n(-180)}° around Y, with 510px of perspective. Skew the sheet vertically by up to 14° at the halfway point to suggest a curl, and flatten it again at both ends.`,
  shelf: ({ to }) =>
    `Stand seven 22×106px spines side by side with 2px gaps and 440px of perspective. Hinge an 87×106px front cover on the left edge of the fourth spine and rotate it from -89°, where it is edge-on, to ${to(-89, 89)}° so it faces the viewer over the books to its right.`,
  cover: ({ range }) =>
    `Arrange five 82×99px covers 62px apart with 390px of perspective. Push each one back 56px per step from the selection and turn the side covers 51° toward it. Move the selection from the second cover to the fourth and stack the covers by their distance from it.${range}`,
  depthstack: ({ range }) =>
    `Stack four 155×86px panels with 420px of perspective, each 71px farther back and 22px higher than the one in front. Move all of them forward through three places. When a panel passes the front, send it to the back of the stack.${range}`,
  carousel: ({ n }) =>
    `Place eight 53×68px tiles evenly on a ring with a 101px horizontal radius and 85px of depth, seen with 390px of perspective. Lower the front of the ring by 30px and raise the back by the same amount. Turn the ring by ${n(360)}° with every tile facing forward and sort the tiles by depth.`,
  iso: ({ n }) =>
    `Build a 3×3 grid of 39px tiles with 3px gaps. Rotate the whole grid to ${n(60)}° around X and ${n(45)}° around Z without perspective, so it becomes a flat diamond. Give each tile a hard 3px shadow.`,
  mouse: ({ n }) =>
    `Draw a 248×148px wireframe room from six nested rectangles and four lines that run from the corners to a vanishing point. Move that point by ${n(100)}% of the pointer offset from center. Shift each inner rectangle in proportion to its depth and keep the outer one fixed.`,
  object: ({ to }) =>
    `Build an 85px cube from six translucent colored faces with 540px of perspective. Rotate it from -24° to ${to(-24, 180)}° around X and from 35° to ${to(35, 360)}° around Y together.`,

  // Microinteractions
  ripple: ({ px }) =>
    `Clip a fading wave to a 126×44px pill and expand it to a radius of ${px(130)}.`,
  press: ({ px, to }) =>
    `Push a 76×69px white key down by ${px(10)}. Shrink the solid gray edge beneath it from 12px to ${to(12, -10)}px at the same time, so its base stays in place.`,
  border: ({ n }) =>
    `Put a dark 126×44px pill over a slightly larger one that shows as a 2px border. Fill the larger one with a conic gradient that is transparent for more than half the turn and brightens from violet to white. Rotate the gradient by ${n(360)}° so the light runs around the outline.`,
  fill: ({ px, n }) =>
    `Clip a 240px light blue shape with a 43% corner radius to a cream 126×44px pill. Raise it by ${px(54)} from below while it turns ${n(360)}°, so its uneven edge looks like a moving waterline. Keep the label above the liquid.`,
  icon: ({ n }) =>
    `Rotate a 61px violet disc and its 36px plus sign by ${n(45)}° as one element, so the plus becomes a close icon. Do not swap the glyph.`,
  success: ({ range }) =>
    `Shrink a 48px-tall pill from 136px to 48px wide until it is a circle. At the halfway point, replace its label with a check mark and change it from cream to green.${range}`,
  loading: ({ range }) =>
    `Replace the label of a 126×44px pill with a 23px ring after 8% of the progress and keep the pill size unchanged. Give the ring a faint 3px stroke with a dark top quarter and spin it three full turns.${range}`,
  toggle: ({ px }) =>
    `Move the 42px thumb ${px(43)} across a 95px rounded track.`,
  check: ({ range }) =>
    `Draw a tick inside a 63px light green circle with a 5px dark stroke and round caps and joins. Trace the short downstroke and then the long upstroke as one path by animating its dash offset from 1 to 0. Keep the circle still.${range}`,
  copy: ({ range }) =>
    `Show two overlapping sheets, 13×15px each, next to a Copy label in a 126×44px pill. At the halfway point, swap both at once for a check mark and Copied. Do not crossfade or resize the pill.${range}`,
  confetti: ({ px }) =>
    `Launch 47 pieces, 6×11px each and in six colors, from 39px below the center of the button. Spread them up to ${px(127)} to either side while each rises to its own height, about 90px at most, and falls again. Spin each piece at a different rate and keep it opaque until a fast fade at the end.`,
  like: ({ to }) =>
    `Scale a 65px heart to ${to(1, 0.45)} at the halfway point and back to 1. Turn it from cream to red at 15% progress. Send nine 3×17px sparks, 40° apart, from 36px to 67px away from the center and fade them in and out on the same half-sine.`,
  bell: ({ range }) =>
    `Swing a 58px amber bell around its top through three full cycles, reaching about 32° at first and fading to rest. Grow a red unread dot at its top right from nothing to a radius of about 7px during the same time.${range}`,
  send: ({ px, k }) =>
    `Launch a 44px light blue arrowhead ${px(158)} to the right and ${round(97 * k * k)}px up. Make the climb quadratic so the path starts flat and steepens, and tilt the nose from 8° to ${round(8 + 49 * k)}° upward along the way.`,

  shape: ({ n }) =>
    `Describe a 124px five-pointed star and a heart of about the same size with 120 points each, starting at the top center and running clockwise. Interpolate every point by ${n(100)}% of the way and write the result to the d attribute of one path. Fade the fill from amber to red at the same time and round the joins with a 7px stroke.`,

  // Navigation
  indicator: ({ px }) =>
    `Set three links in equal 72px columns with a 45×3px orange line 11px below them. Slide the line by ${px(144)} from the first link to the last at a constant width.`,
  tabs: ({ range }) =>
    `Slide an 82×29px violet pill by 88px from the first tab to the second inside a 190×114px panel. Below it, reshape three 48×49px columns into three 158×12px rows in step with the pill.${range}`,
  burger: ({ range }) =>
    `Stack three 43×3px bars 13px apart. Move the outer two to the center while they rotate to -45° and 45° to form a cross. Shrink the middle bar to zero width at the same time.${range}`,
  radial: ({ px, n }) =>
    `Hide six 34px round actions behind a 48px trigger. Move them ${px(64)} outward at 60° intervals, all at the same time, and rotate the plus sign on the trigger by ${n(45)}°.`,
  nav: ({ to }) =>
    `Widen a 137px-tall rail from 51px to ${to(51, 103)}px. Keep three 18px icons fixed 16px from the left and 40px apart, and uncover their labels only by moving the clipped right edge.`,
  command: ({ n, to }) =>
    `Dim the 190×114px page to ${to(1, -0.7)} opacity. Scale a 212×133px panel with a search field and two commands from 0 to ${n(1)} at its center, in front of the page.`,
  floating: ({ to, px }) =>
    `Turn a 240×45px bottom bar with four icons into a floating pill. Narrow it to ${to(240, -72)}px, raise it by ${px(40)} and increase its corner radius from 5px to ${to(5, 18)}px. Keep the icons evenly spaced as it shrinks.`,
  crumb: ({ px }) =>
    `Clip a row of four breadcrumbs, 72px apart, to a 216×50px window that shows three. Slide the row left by ${px(72)}, so the oldest ancestor leaves on the left while the new destination enters on the right.`,
  dropdown: ({ px }) =>
    `Place a menu 5px below a 150×36px trigger. Grow its clipped height from 0 to ${px(98)} to uncover three 32px-tall choices from top to bottom. Do not scale the text.`,
  drawer: ({ range }) =>
    `Slide a full-height sheet, 97px wide, in from the left edge of a 190×114px screen. Fade a near-black overlay from 0 to 0.6 opacity over the content behind it during the same time.${range}`,

  // Overlays
  tooltip: ({ to, px }) =>
    `Line up four 40px icon buttons at 48px intervals. Show a 30px-tall label with a small arrow 9px above the hovered or focused one, rising by ${px(7)} while it scales from ${to(0.9, 0)} to ${to(0.9, 0.1)} from its bottom edge and fades in. Wait before the first label only. While one is open, move to a neighbor's label at once with no delay and no animation, and close with a short fade. Connect each label with aria-describedby and close on Escape.`,
  context: ({ to }) =>
    `Open a 118×110px menu of four commands with one corner exactly on the pressed point. Scale it from 0.86 to ${to(0.86, 0.14)} out of that corner while it fades in. Open it upward or to the left when there is no room, with the origin moved to the corner that stays on the point. Support the arrow keys, Escape and a press outside.`,
  dialog: ({ to, px }) =>
    `Fade a near-black layer to ${to(0, 0.62)} opacity over the page. In front of it, scale a 212×116px dialog from 0.94 to ${to(0.94, 0.06)} while it rises by ${px(10)} and fades in. Leave faster than you enter. Use a native dialog element with showModal(), so focus stays inside, and return focus to the opener.`,

  // Forms
  label: ({ to, px }) =>
    `Lay a 16px label over an empty 218×52px field. On focus, raise it by ${px(26)} onto the top border and scale it to ${to(1, -0.25)} from its left edge, with the field color behind it so it cuts the border. Crossfade the border from 1px gray to 2px violet and fade the example text in over the second half. Keep the label raised while the field has a value, and use a real label element.`,
  code: ({ range }) =>
    `Line up six 34×46px boxes with 8px gaps. Pop each digit in from 0.6 scale and 12px below while it fades in, one after another. Outline the box that comes next in violet, and all six in green once the last digit is in. Use one real input with autocomplete="one-time-code" behind the boxes, so pasting works.${range}`,
  hold: ({ range }) =>
    `Fill a 176×52px dark red pill with bright red from left to right while it is pressed, by clipping a second layer that has the same label in white. Shrink the pill by 4% while it is held. Replace the label with a check mark and Deleted only when the fill is complete, and drain it quickly on early release.${range}`,

  // Page transitions
  push: ({ range }) =>
    `Slide the next 214×134px page in from the right edge over the current one, with a soft shadow on its left edge. Move the current page left by 60px at the same time and dim it to 0.45 black. Going back plays the exact reverse, so the direction always tells where you are.${range}`,
  circle: ({ range }) =>
    `Stack the next 240×144px page over the current one and clip it to a circle centered on the pressed point. Grow the radius from 0 to the distance of the farthest corner, so the page is covered exactly when the motion ends. Shrink it back into the same point.${range}`,
  through: ({ range }) =>
    `Fade the old 214×134px page out over the first 35% of the time. Only then fade the new one in while it scales from 0.92 to 1, so the two never overlap.${range}`,

  // Cursor
  custom: ({ n }) =>
    `Hide the system cursor. Draw a 39px pale yellow ring with a 1.5px stroke, crossed by two 61px hairlines, and place it at ${n(100)}% of the pointer offset from center.`,
  trail: ({ px }) =>
    `Remember the last 18 pointer positions and draw a dot at each. Shrink the dots from ${px(19)} for the newest to ${px(2)} for the oldest, fade them from 0.9 to about 0.3 opacity and change color every three dots. Draw an arrow cursor at the front.`,
  distort: ({ n }) =>
    `Draw 15 horizontal lines 10px apart across a 252px-wide area, each from 57 points. Push every point vertically away from the pointer by ${n(2)} × its vertical distance × e^(−d² ÷ 1700), where d is its distance to the pointer in pixels.`,
  attract: ({ n }) =>
    `Fill a 17×9 grid with violet dots of 2.4px radius, 14px apart horizontally and 15px vertically. Move each one toward the pointer by ${n(1.9)} × e^(−d ÷ 48) of its distance d, so the nearest dots pass through the pointer and distant ones barely move.`,
  repel: ({ n }) =>
    `Fill a 17×9 grid with dots of 2.4px radius, 14px apart horizontally and 15px vertically. Move each one directly away from the pointer by ${n(1.9)} × e^(−d ÷ 48) of its distance d. Change the dots from violet to orange while they are pushed.`,
  scale: ({ to, n }) =>
    `Follow the pointer at ${n(100)}% of its offset with a 2px white ring in difference blend mode. Grow the ring from 19px to ${to(19, 56)}px within 62px of the button center and to ${to(19, 8)}px everywhere else.`,
  cursorMask: ({ n }) =>
    `Stack a lime copy of a 55px bold word exactly over a dark gray one. Clip the lime copy to a 41px-radius circle. Per pixel of pointer offset, move the circle by ${n(0.43)}% of the text width and ${n(1)}% of its height.`,
  preview: ({ n }) =>
    `Show a 107×72px image, tilted by 8°, over a list of three 28px italic names. Keep it 42px to the right of ${n(100)}% of the pointer offset, limited to 90px horizontally and 54px vertically from center. Shift the layers inside the image with vertical pointer movement.`,

  // Visual effects
  glass: ({ px }) =>
    `Place a 173×98px translucent white pane with a 14px backdrop blur and a 1px light border over two colored balls. Move the 87px violet ball ${px(95)} to the right and the 80px orange ball ${px(83)} to the left behind it. Keep the pane still.`,
  skeuo: ({ n }) =>
    `Turn the 93px ridged face of a 102px metal dial by ${n(288)}°, starting at -144°, with an orange marker near its edge. Ring it with 25 ticks, 12° apart, and light each tick orange once the marker reaches it.`,
  neumo: ({ to }) =>
    `Set a 74px round button on a 192×136px panel of the same pale gray. Give it a dark shadow offset 8px to the bottom right and a white one 8px to the top left, both with a 14px blur. Move the dark one to ${to(8, -16)}px and the white one to ${to(-8, 16)}px on both axes, so the light appears reversed.`,
  distortion: ({ px, range }) =>
    `Draw 19 vertical stripes, 6px wide and 10px apart, in bands of color. Displace them horizontally by up to ${px(16)} along a sine wave with one period over their 135px height. Shift the phase by 0.27 radians per stripe and move the wave by one full period per pass.${range}`,
  noise: ({ k, px }) =>
    `Draw a 36px-radius amber circle inside a 55px-radius orange one. Displace both with a two-octave SVG fractal noise filter at a scale of ${px(46)}. Raise its base frequency from 0.015 to ${+(0.015 + 0.08 * k).toFixed(3)} so broad ripples break into fine grain.`,
  mesh: ({ range }) =>
    `Layer four radial gradients in orange, violet, cream and blue over a violet base, each fading out at 38%. Move their centers on separate elliptical paths, 20% horizontally and 18% vertically around the middle, for one full loop per pass. Offset their phases so they cross.${range}`,
  grain: ({ k }) =>
    `Cover a 205×136px violet to coral gradient with a three-octave SVG turbulence filter at a base frequency of 0.8. Change only the noise seed, ${Math.floor(65 * k)} times per pass, so the grain flickers in place.`,
  particles: ({ px, range }) =>
    `Emit 72 round sparks in six colors from the bottom center. Let each rise 140px, drift up to ${px(113)} to either side and shrink from a 3.2px radius to nothing. Give each a random starting phase and restart it at the bottom, so the stream never pauses.${range}`,
  blob: ({ n }) =>
    `Clip a 146px mint, violet and pink gradient to a closed shape of 123 points. Set its radius to 35% of the size plus ${n(8)}% × sin(3a + 2πt) plus 5% × cos(5a − 2πt), where a is the angle, so two waves run around the edge in opposite directions.`,
  rgb: ({ px }) =>
    `Draw a 61px bold word three times in pure red, green and blue with screen blending, so the overlap is white. Keep green centered and move red left and blue right by an amount that swings between ${px(1)} and ${px(13)} on one sine cycle per pass.`,
  glitch: ({ px }) =>
    `Cut a 51px bold word into 13 horizontal slices and color every third one orange. At any moment, shift roughly a third of the slices, chosen by noise, up to ${px(28)} left or right and leave the others aligned. Jump between states without easing.`,
  shader: ({ to }) =>
    `Widen a lime rectangle from 37px to ${to(37, 279)}px, entering from the left edge of a 207×132px violet card. Displace its edge with a two-octave SVG fractal noise filter at a base frequency of 0.18 and a scale of 91px, so the boundary looks torn.`,
  reflection: ({ px }) =>
    `Clip a 65px-wide white gradient band, tilted by 22° and transparent on both sides, to a 190×114px brushed metal card. Move it ${px(274)} to the right, from fully outside the left edge across the surface.`,
  cloth: ({ n, range }) =>
    `Simulate a grid of 16×9 points spaced 10px apart with its top row fixed. For every frame run 24 steps of gravity, damping and a sideways sine wind of strength ${n(0.42)}, each followed by three passes that restore the 10px spacing. Draw thick violet rows and thin cyan columns, and move the wind through one cycle per pass.${range}`,

  // Loading & feedback
  skeleton: ({ range }) =>
    `Stack three 17px-tall bars, 178px, 147px and 164px wide, with 13px gaps and a 6px radius. Fill them with a slightly slanted gray gradient three times their width and move it from left to right, so a lighter band crosses all rows together.${range}`,
  spinner: ({ range }) =>
    `Draw an arc with a 35px radius and a 7px violet stroke with round caps. Vary its length between 7% and 85% of the circle on one sine cycle while it travels two full turns per pass.${range}`,
  dots: ({ range }) =>
    `Place three 13px dots 8px apart in a gray chat bubble with one tight corner. Move each 7px up and down on a sine wave. Delay each dot by 1 radian after the one before it and complete one cycle per pass.${range}`,
  ring: ({ n }) =>
    `Draw a 98px-diameter ring with an 8px stroke. Fill it clockwise from 12 o'clock to ${Math.min(100, n(100))}% in light green over a dark gray track, with round caps. Count the rounded percentage up in the center at the same rate.`,
  steps: ({ n }) =>
    `Connect four numbered 29px circles, 62px apart, with a 186×4px track. Fill the track with green from the left to ${Math.min(100, n(100))}%. Switch each circle from gray to green at the moment the fill reaches it.`,
  toast: ({ px }) =>
    `Raise a 177×44px message by ${px(111)} from below the frame during the first 11% of the duration. Hold it there and lower it again during the last 11%. Keep the page behind it dimmed to 0.45 opacity.`,
  error: ({ range }) =>
    `Shake a 194×46px field with a red border and red text sideways through five sine cycles. Start with a swing of about 21px and reduce it linearly to zero, so the field stops exactly where it began.${range}`,
  sweep: ({ n }) =>
    `Rotate a green conic gradient by ${n(360)}° over a 132px radar disc. Let the beam fade out over the 32% of the circle behind its bright edge. Add range rings 22px apart and four fixed 6px blips.`,
  equalizer: ({ range }) =>
    `Line up 24 bars, 5px wide with 4px gaps, centered vertically. Vary each height between 12px and at most 101px with |sin(2πt + 0.42i) × cos(i)|, where i is the bar index, so neighbors peak at different heights and times.${range}`,

  // Gestures
  swipe: ({ px }) =>
    `Slide a 207×44px message row left by ${px(87)} to uncover a red Delete action that stays fixed behind its right end.`,
  pull: ({ px, n }) =>
    `Drag a 190×114px card down by ${px(64)} to uncover a 26px violet ring with a gap in it. Turn the ring by ${n(360)}° in proportion to the pull.`,
  sheet: ({ px }) =>
    `Raise a rounded 190×114px sheet with a 35×4px handle by ${px(82)} over a landscape, inside a clipped frame of the same size. Begin with only its top 31px visible.`,
  slider: ({ range }) =>
    `Stack a grayscale copy of a 202×124px landscape over the color version. Clip it to the left of a 2px divider with a 25px round handle, and map the pointer position across the full width to the divider position from edge to edge.${range}`,
  peel: ({ px }) =>
    `Clip a 118px round amber sticker. Move a folded flap, tilted by -45° with a light underside and a soft shadow, diagonally in from the bottom right by ${px(51)} on both axes, so the corner appears to roll back.`,
  sortable: () =>
    `Stack four 190×34px rows at 40px intervals. Let the first row follow the pointer exactly along the vertical axis, scaled up to 1.05 between slots and above the others. As it passes the middle of a neighbor, move that neighbor by one slot in the other direction. On release, drop the row into the nearest slot. Let the arrow keys move it one slot at a time and announce the new position.`,
  drag: ({ range }) =>
    `Carry a 62×64px tile 120px to the right into a 78px dashed slot. Lift it along a 25px arc and tilt it by up to 12° at the midpoint, then set it down level. Turn the slot outline green after 80% of the way.${range}`,
  unlock: ({ range }) =>
    `Drag a 39px lime thumb 139px along a dark 186×44px track. Change the label from Slide to Open once the thumb has covered 88% of the way.${range}`,
  resize: ({ to }) =>
    `Resize an 86×57px outlined frame to ${to(86, 92)}×${to(57, 52)}px with its top left corner fixed. Attach an 11px square handle to the bottom right corner so it follows the frame.`,

  // Data visualization
  bars: ({ n }) =>
    `Stand seven 21px-wide bars with 8px gaps on one baseline. Grow them together from 3px to their own values, between ${round(3 + n(43))}px and ${round(3 + n(116))}px, with rounded top corners and fixed bottoms.`,
  line: ({ range }) =>
    `Draw a 4px lime curve through a 217×131px chart with thin left and bottom axes. Normalize its length to 1 and animate the dash offset from 1 to 0, so the series grows from left to right along its path. Keep the axes still.${range}`,
  pie: ({ range }) =>
    `Split a 123px pie into four equal wedges on a dark gray base. Grow all four at the same time, each clockwise from its own starting angle, until each fills its quarter.${range}`,
  scatter: ({ range }) =>
    `Scatter 63 dots with a 4px radius, in three colors, over a 237×144px plot. Gather each color around its own center, 72px apart horizontally, by reducing the spread to 20% horizontally and 35% vertically. Move all the dots at the same time.${range}`,
  tree: ({ px }) =>
    `Place a root dot 54px above three branch dots. Spread the outer branches ${px(73)} to each side, and from every branch grow two leaves ${px(52)} down and ${px(19)} to either side. Keep all the connecting lines attached as the dots move.`,
  gauge: ({ n }) =>
    `Draw a violet semicircle with a 75px radius and a 12px stroke with round caps. Rotate a 65×4px needle by ${n(180)}° around a hub of 8px radius, from pointing left over the top toward the right.`,
  heat: ({ range }) =>
    `Fill an 8×8 grid with 14px green cells and 4px gaps. Raise each cell from 0.14 opacity to its own value, up to 0.99. Start each diagonal, from the top left corner, 6% of the duration after the previous one.${range}`,
  donut: ({ px }) =>
    `Draw a donut of four equal segments with a 45px radius, a 22px stroke and thin gaps. Pull only the bottom right segment away from the center by ${px(19)} on both axes and keep the other three still.`,
  network: ({ range }) =>
    `Connect a point on the left to one on the right, 196px apart, through three middle nodes at 55px above, level with and 55px below the center. Send one 6px-radius pulse along each route at the same time, so they split, pass the middle nodes together and meet again.${range}`,

  // Geometric motion
  liss: ({ range }) =>
    `Plot x = 88px × sin(3a) and y = 66px × sin(2a) as a 3px light blue line. Extend the angle a from 0 to a full turn, so the curve draws itself from a dot at the center until it closes.${range}`,
  mandala: ({ n }) =>
    `Arrange 12 outlined amber ellipses, 26×66px each, at 30° intervals with their centers 32px from the middle. Turn every ellipse by ${n(360)}° around its own center, all together, so the overlapping pattern opens and closes.`,
  spiral: ({ n, px }) =>
    `Draw a 4px orange Archimedean spiral from 301 points around a center dot. Increase its turns from 0 to ${n(5)} and its outer radius from 0 to ${px(67.2)} together, so it winds outward with even spacing.`,
  moire: ({ n }) =>
    `Stack two 169×110px gratings of 1px violet lines spaced 4px apart. Keep one still and rotate the other to ${n(27)}° around the shared center, so wide interference bands form and tighten.`,
};

const triggers: Record<string, string> = {
  useHover: "pointer entry, tracking the pointer and reversing on leave",
  useClick: "click or keyboard activation, reversing on the next one",
  usePulse: "click or keyboard activation, replaying from the start each time",
  useScroll: "local scrolling, mapping 450px to progress",
  useSnap:
    "local scrolling, mapping 450px to progress and settling on the nearest third once scrolling pauses for 180ms",
  useHold:
    "press and hold with a pointer, Space or Enter, completing after the full duration and reversing on early release",
  useAuto:
    "automatic playback, alternating forward and backward with a 650ms hold",
  useDrag:
    "pointer drag to the right with touch support, mapping 120px to progress and finishing at the nearer end on release",
  useLeft:
    "pointer drag to the left with touch support, mapping 120px to progress and finishing at the nearer end on release",
  useUp:
    "upward pointer drag with touch support, mapping 120px to progress and finishing at the nearer end on release",
  useDown:
    "downward pointer drag with touch support, mapping 120px to progress and returning to the start on release",
  useRubber:
    "pointer drag to the right with touch support, mapping 120px to progress and returning to the start on release",
  useAbsolute:
    "pointer drag with touch support, following the horizontal pointer position and staying where it is released",
  useSlots:
    "vertical pointer drag with touch support, mapping 120px to three slots and settling in the nearest one on release",
  useCoast: "pointer drag with touch support",
};

export function promptFor(
  i: Item,
  o: Timing,
  stack: Stack = stacks[0],
  text = "",
) {
  const easing =
    o.easing +
    (o.easing === "Custom"
      ? ` cubic-bezier(${o.curve.join(", ")})`
      : o.easing === "Spring"
        ? ` stiffness ${o.stiffness}, damping ${o.damping}, mass ${o.mass}`
        : "");
  const length = playtime(o),
    uses = timingControls(i),
    lower = (text: string) => text[0].toLowerCase() + text.slice(1);
  return (
    `Implement ${i.name} (${i.aliases}). ${i.info}. ` +
    `${details[i.id](scale(o.intensity / 100))} ` +
    (text.trim() && worded.has(i.id)
      ? `Use the text ${JSON.stringify(text.trim())} and fit its size to the space. `
      : "") +
    `Trigger on ${triggers[spec(i).interaction]}. ` +
    `Use ${o.duration}ms per full transition with ${easing} easing and ${o.intensity}% intensity. ` +
    (length > o.duration
      ? `Let the spring run on until it settles exactly on its target, about ${length}ms. `
      : "") +
    (uses.delay && o.delay ? `Wait ${o.delay}ms before entering. ` : "") +
    (uses.exit && o.exit && o.easing !== "Spring"
      ? `Play the way back along the same curve in ${o.exit}ms. `
      : "") +
    (uses.stagger && o.stagger != null && o.stagger !== 100
      ? o.stagger
        ? `Set the gap between items to ${o.stagger}% of the gap described above and adjust the time each one takes, so the last still finishes at the same moment. `
        : "Start all the items together instead of one after another. "
      : "") +
    `${stackTiming(stack, o)} ${stackBrief(stack, spec(i).interaction)} ` +
    `${costBrief(i)} ` +
    `When prefers-reduced-motion is set, ${lower(reduced[i.id].text)}. ` +
    "Preserve hit targets."
  );
}
