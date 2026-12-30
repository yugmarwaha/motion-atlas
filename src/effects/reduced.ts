import type { Alternative } from "./runtime";

// What each effect does instead when someone asks for less motion, as
// id | mode | instruction. The mode is what Surface really plays:
//   fade       dissolves between the resting and the finished state
//   fade@wait  keeps the full duration as a wait, then dissolves
//   cut        goes to the finished state at once, or follows the input exactly
//   highlight  stays at rest and only brightens
//   flash@n    dissolves to the frame at progress n and back
//   still@n    holds the frame at progress n
const rows = `
books|fade|Dissolve to the opened shelf without sliding or lifting any book
magnet|highlight|Keep the button in place and brighten it
expand|fade|Dissolve between the closed and the open pill
tilt|highlight|Keep the card flat and brighten it
spot|highlight|Keep the window in the center of the card and brighten it
glow|highlight|Keep the glow in the center of the card and brighten it
direction|fade|Fade the label in over the image instead of sliding it from an edge
curtain|fade|Dissolve from the cover to the image
underline|fade|Fade the rule in at its full length
elastic|highlight|Keep the pill at its size and brighten it
dock|highlight|Keep every icon at its size and brighten the dock
perspective|highlight|Keep the panel facing forward and brighten it
spring|still@1|Show the finished curve with the dot at rest on the target
inertia|cut|Let the ball follow the drag and stop where it is released, without coasting
momentum|still@0|Hold one frame with the first ball raised
bounce|still@1|Show the ball at rest on the floor
overshoot|still@1|Show the ball on its target
anticipate|still@1|Show the ball at the end of its path
follow|still@1|Show all the balls where they arrive
squash|still@0|Show the ball at the top in its round shape
gravity|still@1|Show all the balls where they land
collision|still@0.65|Hold the ball still inside the box
rubber|cut|Keep the resistance while dragging and return at once on release
float|still@0|Hold the card at its middle height over a steady shadow
pendulum|still@0.25|Let the pendulum hang straight down
orbit|still@0.65|Hold the satellite at one point of its orbit
flip|fade|Dissolve from the old order to the new one without moving a tile
shared|fade|Dissolve from the thumbnail to the full image
morph|fade|Dissolve from the columns to the rows
accordion|fade|Dissolve between the closed and the open rows instead of growing the height
stagger|fade|Fade all the tiles in together, already in place
stack|fade|Dissolve from the fan to the pile
cards|fade|Dissolve to the new widths
masonry|fade|Dissolve from one column layout to the other
reorder|fade|Dissolve to the new order without moving a row
view|fade|Keep the crossfade, which moves nothing, and shorten it
container|fade|Dissolve from the button to the dialog
filter|fade|Dissolve to the filtered grid without shrinking or sliding tiles
standard|fade|Dissolve to the new widths
insert|fade|Fade the new row in after the others jump to their new places
parallax|still@0|Lock every layer together so the landscape scrolls as one flat image
reveal|fade|Fade all the tiles in together, already in place, at the halfway point
linked|still@0|Keep the tile upright while the page scrolls
sticky|cut|Move the captions only as far as the scroll, with no easing after it
snap|cut|Jump to the nearest panel once scrolling pauses
horizontal|cut|Move the row only as far as the scroll, with no easing after it
sequence|cut|Change the frame exactly with the scroll, with no easing after it
velocity|cut|Scroll the lines without ever skewing them
pin|cut|Move the blocks and the heading only as far as the scroll, with no easing after it
depth|fade|Dissolve from the first to the last view at the halfway point instead of zooming
progress|cut|Grow the bar exactly with the scroll, with no easing after it
type|still@.99|Show the whole word at once beside a steady caret
scramble|cut|Show the readable word at once, without cycling glyphs
letters|still@1|Show the whole word in place
words|still@1|Show every word in focus
mask|still@1|Show the headline in place
kinetic|still@0|Hold one frame of the wave
variable|still@1|Set the word in its heaviest weight
textmorph|still@1|Show the second word without blur
rotate|still@0|Show the first headline and leave the stack where it is
split|still@0|Show the word in one piece
liquid|still@0.65|Hold the water at one level
write|still@1|Show the finished signature
marquee|still@0|Stop the row so it can be read
count|still@1|Show the final number at once
ticker|still@1|Show the new number at once
stream|still@1|Show the whole answer at once, or whole paragraphs as they arrive
tracking|still@1|Set the final letter spacing at once
layers|fade|Dissolve from the stacked to the separated layers
cardflip|fade|Dissolve from the front to the back without turning the card
book|fade|Dissolve from the closed to the open book
page|fade|Dissolve from one spread to the next without turning the sheet
shelf|fade|Dissolve to the open cover without swinging it
cover|fade|Dissolve to the next selection without moving the covers
depthstack|fade|Dissolve to the next order without moving the panels
carousel|highlight|Keep the ring still and brighten it
iso|fade|Dissolve from the flat to the angled grid
mouse|highlight|Keep the vanishing point in the center and brighten the lines
object|fade|Dissolve to the new angle without turning the cube
ripple|flash@0.3|Fade a soft circle in and out in place instead of expanding it
press|cut|Switch to the pressed state at once
border|flash@0.5|Dissolve the light to the other side of the outline and back without turning it
fill|fade|Dissolve to the filled button
icon|fade|Dissolve from the plus to the close icon
success|fade|Dissolve from the button to the green badge
loading|fade|Dissolve from the label to a ring that stands still, and say in text that it is loading
toggle|cut|Move the thumb at once and keep the color change
check|fade|Fade the finished tick in
copy|cut|Swap the icon and the label at once
confetti|flash@0.4|Fade a still burst in and out
like|fade|Dissolve from the cream to the red heart, without the pop or the sparks
bell|fade|Keep the bell still and fade the unread dot in
send|fade|Dissolve the arrowhead from its start to its end point
shape|fade|Dissolve from the star to the heart
tooltip|fade|Keep the delay and fade the label in without moving or scaling it
context|fade|Fade the menu in at its full size
dialog|fade|Fade the dialog and the dimmed page in, without scaling
label|fade|Dissolve the label to its raised position
code|fade|Show the digits and the finished state together
hold|fade@wait|Keep the full hold time but leave the button unfilled, then dissolve to the finished state
push|fade|Dissolve from one page to the next without sliding
circle|fade|Dissolve from one page to the next without the growing circle
through|fade|Dissolve from one page to the next without scaling
indicator|cut|Move the line to the new link at once
tabs|fade|Dissolve the pill and the panel to the new tab
burger|fade|Dissolve from the bars to the cross
radial|fade|Fade the actions in, already in place
nav|fade|Dissolve between the narrow and the wide rail
command|fade|Fade the panel in at its full size
floating|fade|Dissolve from the attached bar to the floating pill
crumb|fade|Dissolve to the new path without sliding the row
dropdown|fade|Fade the menu in at its full height
drawer|fade|Fade the sheet and the overlay in, already in place
custom|cut|Keep the reticle exactly on the pointer, with no easing
trail|highlight|Keep the dots together in one place and leave the system cursor alone
distort|highlight|Keep the lines straight and brighten them
attract|highlight|Keep the dots on their grid and brighten them
repel|highlight|Keep the dots on their grid and brighten them
scale|cut|Resize the ring at once when it reaches the button
cursorMask|highlight|Keep the lit circle in the center of the word and brighten it
preview|highlight|Keep the image in one place beside the list and brighten it
glass|still@0.65|Hold the shapes still behind the glass
skeuo|still@0.65|Hold the dial at one setting
neumo|still@0|Show the raised button
distortion|still@0.65|Hold one frame of the wave
noise|still@0.65|Hold one frame of the ripples
mesh|still@0.65|Hold the color fields in place
grain|still@0|Keep the grain but never refresh it
particles|still@0.65|Hold one frame of the sparks
blob|still@0.65|Hold one shape
rgb|still@0|Keep the narrow color offset and do not change it
glitch|still@0|Hold one frame without any jumps
shader|still@1|Show the finished color without the moving edge
reflection|highlight|Leave the light band out and brighten the metal
cloth|still@0|Hold one shape of the fabric
skeleton|still@0|Show flat placeholders without the moving band
spinner|still@0.25|Hold a nearly closed ring and say in text that it is loading
dots|still@0|Hold the dots still and say in text that someone is typing
ring|still@0.65|Update the arc and the number in steps instead of sweeping
steps|still@0.65|Fill the track up to the current step at once
toast|still@0.5|Show the message in place without sliding it
error|still@0|Keep the red border and the message, and do not shake
sweep|still@0.65|Hold the beam at one angle with the blips visible
equalizer|still@0.65|Hold the bars at one level
swipe|cut|Let the row follow the finger, then go to its resting place at once
pull|cut|Let the card follow the finger and return at once on release
sheet|cut|Let the sheet follow the finger, then go to its resting place at once
slider|cut|Keep it as it is, since the divider only moves with the pointer
peel|cut|Let the flap follow the finger, then go to its resting place at once
sortable|cut|Let the row follow the pointer and drop into the nearest slot at once
drag|cut|Let the tile follow the pointer without lifting or tilting on release
unlock|cut|Let the thumb follow the finger, then go to its resting place at once
resize|cut|Resize exactly with the pointer, then go to the resting size at once
bars|still@1|Show the bars at their values at once
line|still@1|Show the whole line at once
pie|still@1|Show the full wedges at once
scatter|still@1|Show the clusters at once
tree|still@1|Show the open tree at once
gauge|still@0.65|Point the needle at its value at once
heat|still@1|Show every cell in its final color at once
donut|still@1|Show the segment already pulled out
network|still@0.65|Hold the pulses on their routes
liss|still@1|Show the finished curve
mandala|still@0.65|Hold the petals at one angle
spiral|still@1|Show the finished spiral
moire|still@0.65|Hold the upper grating at one angle
`;
export type Reduced = { alternative: Alternative; text: string };
export const reduced: Record<string, Reduced> = Object.fromEntries(
  rows
    .trim()
    .split("\n")
    .map((row) => {
      const [id, setting, text] = row.split("|");
      const [mode, at] = setting.split("@");
      const alternative = {
        mode,
        ...(at === "wait" ? { wait: true } : at && { at: Number(at) }),
      };
      return [id, { alternative: alternative as Alternative, text }];
    }),
);
