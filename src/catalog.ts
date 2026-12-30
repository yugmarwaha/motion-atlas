const rows = `
#Hover interactions
books|Sibling displacement|sibling push, neighbor displacement|Lift the active spine and slide adjacent books apart|Dense shelves and overlapping cards
magnet|Magnetic button|cursor magnet, magnetic attraction|Pull the button toward the pointer within its hit area|Primary calls to action
expand|Hover expansion|grow on hover|Widen the control to expose a label|Compact toolbars
tilt|3D tilt|perspective tilt|Skew the card plane in response to both pointer axes|Product tiles
spot|Spotlight hover|torch reveal|Expose a hidden texture through a moving circle|Explorable artwork
glow|Cursor-following glow|mouse light|Center a soft radial highlight under the pointer|Interactive panels
direction|Direction-aware hover|entry overlay|Slide a layer in from the nearest entry edge|Portfolio grids
curtain|Image reveal|curtain reveal, image wipe|Lift a mask from the bottom of a landscape|Gallery thumbnails
underline|Underline reveal|link sweep|Extend a rule from the left edge of a link|Text navigation
elastic|Elastic hover|jelly hover|Stretch horizontally and rebound past resting width|Playful badges
dock|Dock magnification|macOS Dock effect, fisheye|Scale nearby icons according to pointer distance|App launchers
perspective|Perspective rotation|hinge tilt|Turn a panel about its left edge with depth foreshortening|Folder previews
#Physics
spring|Spring physics|spring interpolation, damped oscillator|Plot displacement as a mass overshoots and settles toward a target|Responsive panels
inertia|Inertia|fling, coast|Continue a dragged puck in its release direction with friction|Draggable controls
momentum|Momentum transfer|Newton’s cradle|Pass an incoming swing through touching suspended balls|Explaining energy transfer
bounce|Elastic bounce|rebound|Bounce off a floor at progressively smaller heights|Landing cues
overshoot|Overshoot|ease out back|Travel beyond a marked destination then return to it|Snapping sliders
anticipate|Anticipation|wind up|Pull back briefly before a forward leap|Launch actions
follow|Follow-through|secondary motion|Let a tail catch up after its leader stops|Trailing badges
squash|Squash and stretch|compression|Flatten on impact and elongate on takeoff|Character motion
gravity|Gravity simulation|free fall|Accelerate several weights downward from rest|Falling items
collision|Collision response|deflection|Reflect a moving ball off the boundary of a box|Billiards and games
rubber|Rubber banding|overscroll resistance|Resist dragging past a boundary and snap back|Pull gestures
float|Floating motion|levitation|Bob a shape over a shadow that shrinks with height|Empty states
pendulum|Pendulum|swing|Orbit a fixed pivot along a repeating arc|Hanging tags
orbit|Orbital motion|satellite|Trace an ellipse around a central body|Activity indicators
#Layout & transitions
flip|FLIP animation|first last invert play|Measure grid endpoints and animate inverse offsets to the final order|Sorting grids
shared|Shared element transition|hero transition|Carry a thumbnail into a larger detail view|Photo viewers
morph|Layout morphing|grid to list|Reshape columns into full-width rows|View selectors
accordion|Accordion expansion|disclosure|Reveal supporting copy while pushing lower rows down|FAQs
stagger|Staggered animation|cascade|Offset the start of each tile by its index|Search results
stack|Card stacking|deck|Gather spread cards into a single offset pile|Grouped tasks
cards|Expanding cards|flex panels|Redistribute width toward the selected panel|Editorial galleries
masonry|Masonry rearrangement|waterfall grid|Repack unequal tiles into a different column count|Inspiration boards
reorder|Animated reordering|sort animation|Move the first row down while shifting others up|Playlists
view|View transition|crossfade|Fade between complete screens|Route changes
container|Container transform|FAB morph|Grow a circular action into a dialog from its corner|Compose windows
filter|Animated filtering|filter grid|Shrink unmatched items and close gaps between survivors|Product filters
standard|Standard layout transition|width tween|Animate column width and let following boxes reflow|Split panes
insert|List item add and remove|enter and exit, list presence|Open a gap for a new row while it fades in, and close it again on removal|To-do lists and carts
#Scroll
parallax|Parallax|layer drift|Move foreground ridges faster than distant peaks|Landscape headers
reveal|Scroll-triggered reveal|intersection reveal|Fade tiles upward as they cross a viewport threshold|Long feeds
linked|Scroll-linked animation|scrub rotation|Map scroll progress directly to rotation|Product tours
sticky|Sticky storytelling|scrollytelling|Keep a chart fixed while successive captions scroll by|Reports
snap|Scroll snapping|snap points|Settle each viewport on a complete panel|Slide decks
horizontal|Horizontal scroll|sideways track|Translate a filmstrip horizontally with vertical input|Project showcases
sequence|Scroll-driven image sequence|frame sequence|Select discrete lunar phase frames by scroll position|Frame-by-frame narratives
velocity|Scroll velocity skew|speed distortion|Slant scrolling text according to input speed|Expressive lists
pin|Pinned section|scroll pin|Pause a heading mid-scroll as blocks pass behind it|Chapter markers
depth|Depth scrolling|z zoom|Push nested portals toward the viewer|Immersive stories
progress|Scroll progress indicator|reading progress|Fill a bar in proportion to the distance read|Articles
#Typography
type|Typewriter|typing effect|Append one character at a time beside a blinking caret|Short introductions
scramble|Text scramble|decrypt, random letters|Resolve cycling glyphs to readable letters in order|Hovering over project names
letters|Character stagger|letter cascade|Raise and fade glyphs one after another|Display titles
words|Word-by-word reveal|word stagger|Bring successive words into focus|Short statements
mask|Masked text reveal|line reveal|Move a headline through a fixed clipping window|Editorial openings
kinetic|Kinetic typography|wave text|Roll a traveling wave through the baseline|Music branding
variable|Variable font animation|weight axis|Interpolate a variable typeface from thin to heavy|Emphasized headings
textmorph|Text morphing|blur dissolve|Blur and merge one word into another|Changing categories
rotate|Rotating headlines|vertical ticker|Cycle phrases through a single line vertically|Value propositions
split|Split text|sliced type|Separate upper and lower halves horizontally|Title transitions
liquid|Liquid text|wave fill|Fill outlined type with a rising wave|Loading titles
write|Handwriting animation|stroke reveal|Draw connected cursive strokes along their path|Signatures
marquee|Marquee|running text|Loop a horizontal line without a visible seam|News tickers
count|Count up|number tween|Interpolate a formatted value toward a total|Metrics
ticker|Number ticker|rolling digits, odometer, slot counter|Roll each digit column up to its new value|Prices and live counters
stream|Streaming text|AI response, shimmer text, LLM output|Shimmer a waiting line, then fade each word into focus as it arrives|AI assistants
tracking|Tracking animation|letter spacing|Spread characters outward from the center|Wordmarks
#3D & spatial
layers|Exploded view|depth separation|Separate translucent planes along their shared vertical axis|Layer inspectors
cardflip|3D card flip|two-sided card|Rotate through an edge to expose the reverse face|Flashcards
book|Book opening|cover hinge|Swing a rigid cover about the spine to reveal a page|Reading previews
page|Page turn|page curl|Sweep a curved sheet across an open spread|Digital magazines
shelf|Interactive bookshelf|spine to cover|Pivot a narrow spine outward to show the front cover|Digital libraries
cover|Cover flow|album browser|Fan side covers around a frontal selection|Media pickers
depthstack|Depth stacking|z stack|Bring nested panels forward in sequence|Window switching
carousel|3D carousel|circular gallery|Rotate tiles on a ring with depth sorting|Product browsing
iso|Isometric transition|axonometric view|Flatten a square grid into an angled diamond|Map views
mouse|Mouse-controlled perspective|vanishing point|Shift the vanishing point of a wireframe room|Spatial backgrounds
object|Object rotation|turntable|Spin a six-faced CSS solid about two axes|Model viewers
#Microinteractions
ripple|Ripple|ink response|Expand a fading circle from the contact point|Touch buttons
press|Press feedback|depression|Compress a raised key down to its base|Keypads
border|Animated border|tracing outline|Sweep a luminous dash around the outline|Focused controls
fill|Liquid fill|wave button|Raise a moving waterline inside a pill|Submit progress
icon|Icon morph|plus to close|Rotate an add symbol into a close symbol|Expandable menus
success|Success transition|confirmation|Collapse a submit pill into a green success badge|Forms
loading|Loading transition|busy button|Replace a label with a spinner|Async actions
toggle|Toggle animation|switch|Slide the thumb while tinting its track|Preferences
check|Animated checkmark|tick draw|Trace two connected segments in a circle|Completed items
copy|Copy feedback|clipboard confirmation|Replace overlapping sheets with a copied label|Snippet buttons
confetti|Confetti burst|celebration|Scatter colored pieces along ballistic arcs|Milestones
like|Like burst|favorite heart|Pop a heart and radiate short sparks|Social reactions
bell|Notification shake|ring|Swing a bell and reveal an unread dot|Alerts
send|Send animation|paper plane|Launch a paper plane along a rising path|Chat
shape|SVG path morph|shape tween, morphing icon|Blend every point of a star outline into a heart outline|Icon states and logos
#Navigation
indicator|Sliding active indicator|nav underline|Move a short line under the active destination|Navigation bars
tabs|Animated tabs|segmented control|Slide a selected pill and replace panel content|Tabbed settings
burger|Hamburger morph|menu to close|Converge outer bars into a cross as the middle fades|Mobile menus
radial|Radial menu|fan menu|Spread actions around a central trigger|Context commands
nav|Expanding navigation|rail expansion|Grow an icon rail to reveal labels|Sidebars
command|Command palette|quick switcher|Scale in a search panel over a dimmed surface|Keyboard tools
floating|Floating navigation|detached toolbar|Lift and inset a bottom bar as a floating pill|Mobile tools
crumb|Breadcrumb transition|path reveal|Slide an ancestor out and append a destination|File browsers
dropdown|Animated dropdown|popover|Unfold choices beneath a trigger|Option menus
drawer|Navigation drawer|off-canvas menu|Slide a side sheet over dimmed content|Small screens
#Overlays
tooltip|Tooltip|hint, hover label|Wait before the first label, then switch instantly between neighbors|Icon toolbars
context|Context menu|right-click menu, pop-up menu|Grow a menu out of the exact point that was pressed|File managers
dialog|Modal dialog|alert, confirmation modal|Settle a dialog into place while the page behind it dims|Confirmations
#Forms
label|Floating label|animated placeholder, Material text field|Lift the placeholder into the border when the field gets focus|Sign-up forms
code|Code input|one-time code, OTP, PIN field|Pop digits into separate boxes and confirm the finished code|Two-factor sign-in
hold|Hold to confirm|press and hold, long press|Fill the button while it is held and drain it on early release|Destructive actions
#Page transitions
push|Page push and pop|directional navigation, slide between pages|Slide the next page over the current one and send it back out the same side|Lists that open details
circle|Circular reveal|clip-path reveal, theme switch|Open the next page as a circle from the point that was pressed|Theme switches
through|Fade through|Material fade through, sequential crossfade|Fade the old page out completely before the new one fades and scales in|Unrelated pages
#Cursor
custom|Custom cursor|crosshair|Replace the system pointer with a precision reticle|Drawing tools
trail|Cursor trail|mouse tail|Leave shrinking dots at prior pointer positions|Interactive backgrounds
distort|Cursor distortion|lens|Warp grid lines around the cursor|Data lenses
attract|Cursor attraction|magnetic particles|Draw surrounding points inward|Interactive constellations
repel|Cursor repulsion|particle avoidance|Push points radially away from the pointer|Playful backgrounds
scale|Cursor scaling|growing pointer|Expand a ring when crossing a target|Clickable media
cursorMask|Cursor masking|spotlight text|Reveal contrasting type inside a pointer mask|Hidden messages
preview|Cursor-following preview|floating thumbnail|Attach a thumbnail to the pointer over a list|Project indexes
#Visual effects
glass|Glassmorphism|frosted glass|Blur the shapes under a translucent pane|Layered controls
skeuo|Skeuomorphism|physical dial|Turn a beveled dial with a calibrated marker|Audio controls
neumo|Neumorphism|soft UI|Reverse paired highlights to inset a soft key|Tactile switches
distortion|Liquid distortion|water warp|Displace stripes with a sinusoidal field|Poster effects
noise|Noise displacement|turbulence|Offset strips with irregular noise|Organic dissolves
mesh|Mesh gradient|gradient field|Blend moving radial color fields|Ambient backgrounds
grain|Animated grain|film noise|Refresh tiny speckles over a gradient|Film treatments
particles|Particle system|emitter|Emit drifting sparks with independent lifetimes|Ambient scenes
blob|Blob morphing|fluid shape|Vary the radius of a closed contour smoothly|Organic accents
rgb|Chromatic aberration|RGB split|Offset color channels around a shared silhouette|Retro graphics
glitch|Glitch effect|signal error|Misalign narrow slices of a title in bursts|Digital transitions
shader|Noise mask transition|turbulent wipe, shader-style transition|Displace the edge of an SVG mask with fractal noise|Textured color transitions
reflection|Light reflection|specular sweep|Sweep a bright diagonal band across a surface|Metallic cards
cloth|Cloth simulation|flag mesh|Integrate gravity and wind through a constrained particle grid|Fabric previews
#Loading & feedback
skeleton|Skeleton shimmer|content placeholder|Run a light band through placeholder rows|Loading feeds
spinner|Indeterminate spinner|activity ring|Lengthen and rotate an open arc|Unknown waits
dots|Bouncing dots|typing indicator|Pulse three dots out of phase|Live chats
ring|Circular progress|determinate ring|Draw a proportionate arc around a percentage|Downloads
steps|Step progress|stepper|Connect completed checkpoints in sequence|Onboarding
toast|Toast notification|snackbar|Slide a transient notice up then dismiss it|Save confirmation
error|Error shake|validation shake|Oscillate a field horizontally with falling amplitude|Invalid input
sweep|Radar sweep|sonar|Sweep a fading sector past blips|Device discovery
equalizer|Audio equalizer|level meter|Modulate bars at independent frequencies|Playback status
#Gestures
swipe|Swipe to delete|row dismissal|Pull a row aside to expose a destructive action|Inbox lists
pull|Pull to refresh|drag refresh|Drag content down to expose a rotating loader|Mobile feeds
sheet|Bottom sheet|drag panel|Pull a rounded sheet up by its handle|Map details
slider|Before and after|comparison slider|Drag a dividing line across two treatments|Photo editing
peel|Sticker peel|corner fold|Roll back a corner to reveal its underside|Collectible stickers
sortable|Drag to reorder|sortable list, drag sorting|Carry a row past its neighbors, which step aside, and drop it into the nearest slot|Playlists and priorities
drag|Drag and drop|drop target|Carry a tile to a highlighted dashed slot|Kanban boards
unlock|Slide to unlock|slide confirm|Drag a thumb along a confirmation track|Intentional actions
resize|Resize handle|drag resize|Change a frame from its bottom corner|Canvas tools
#Data visualization
bars|Bar chart growth|column reveal|Scale bars from a common baseline to their values|Dashboards
line|Line drawing|path tracing|Reveal a data series along its length|Trends
pie|Pie chart reveal|sector sweep|Grow colored wedges around a center|Breakdowns
scatter|Scatter plot transition|point clustering|Move scattered points into distinct clusters|Data exploration
tree|Tree expansion|branch reveal|Grow connections outward from a root node|Hierarchies
gauge|Gauge needle|speedometer|Rotate a needle along a calibrated semicircle|Live readings
heat|Heatmap reveal|matrix wave|Color cells in a diagonal wave by value|Activity calendars
donut|Donut chart separation|exploded donut|Pull a selected segment away along its radius|Highlighting a share
network|Network flow|edge traversal|Send pulses along connected routes|Traffic maps
#Geometric motion
liss|Lissajous curve|harmonic path|Combine perpendicular oscillations at different frequencies|Generative marks
mandala|Rotational symmetry|kaleidoscope|Repeat a rotating petal around a shared axis|Ornamental loaders
spiral|Spiral motion|Archimedean spiral|Increase orbital radius with angle|Drawing effects
moire|Moiré pattern|interference bands|Rotate one fine grating over another|Optical illustrations
`;
export const categories: string[] = [];
let category = "";
export const items = rows
  .trim()
  .split("\n")
  .flatMap((row) => {
    if (row.startsWith("#")) {
      categories.push((category = row.slice(1)));
      return [];
    }
    const [id, name, aliases, info, use] = row.split("|");
    const trigger =
      category === "Scroll"
        ? "Scroll"
        : category === "Gestures" || ["inertia", "rubber"].includes(id)
          ? "Drag"
          : category.startsWith("Hover") ||
              category === "Cursor" ||
              "scramble shelf mouse reflection tooltip".split(" ").includes(id)
            ? "Hover"
            : [
                  "Navigation",
                  "Microinteractions",
                  "Layout & transitions",
                  "3D & spatial",
                  "Overlays",
                  "Forms",
                  "Page transitions",
                ].includes(category)
              ? "Click"
              : "Auto";
    return [{ id, name, aliases, info, use, category, trigger }];
  });
export type Item = (typeof items)[number];

export const hints: Record<string, string> = {
  books:
    "other cards should move away when I hover over one push neighbors aside bookshelf part",
  magnet:
    "button attracts my mouse sticks follows pointer pulls towards cursor",
  spring:
    "element should bounce naturally before settling physical recoil wobble",
  curtain: "image should appear as if a curtain is being lifted unveil photo",
  dock: "MacBook dock Apple icons get bigger near my mouse",
  elastic: "wiggle wobbly jelly",
  tilt: "card leans follows cursor 3d hover trading card",
  morph: "items change shape between grid and list",
  ripple: "water drop circles spread when click material design",
  flip: "smooth sorting jump positions change list shuffle",
  scramble: "letters change hacker matrix decoding",
  type: "typing letters like a terminal text one at a time",
  glass: "blurry transparent background window",
  trail: "dots follow mouse tail",
  parallax: "background moves slower than foreground while scrolling",
  confetti: "fireworks celebration popper",
  skeleton: "shiny loading rows grey skeleton placeholder",
  burger: "three lines menu becomes x",
  like: "heart instagram love",
  pin: "title stays in place as I scroll",
  cover: "album art iTunes",
  drawer: "menu slides from side",
  shared: "image grows to fill screen detail page",
  toggle: "on off switch iPhone",
  stagger: "appear one by one in sequence",
  cursorMask: "see through cursor cutout",
  tooltip: "small label when I hover an icon help text",
  context: "menu opens where I right click",
  dialog: "are you sure window in the middle popup box",
  label: "placeholder moves up when I type material input",
  code: "verification sms digits boxes 2fa",
  hold: "keep pressing long press fills up are you sure",
  push: "iOS navigation next screen slides in from the right back button",
  circle: "dark mode switch grows from the button circle wipe",
  through: "switch between tabs pages calm",
  ticker: "numbers roll like a slot machine airport price changes",
  stream: "ChatGPT answer appears word by word thinking shimmer",
  shape: "one icon turns into another morphing svg",
  sortable: "move items up and down in a list with my finger",
  insert: "todo item appears and disappears other rows move",
  swipe: "dismiss mail dragging left",
};
export function related(item: Item) {
  const groups = [
    "books cards dock shelf expand",
    "tilt mouse perspective cardflip book",
    "spring overshoot bounce elastic rubber",
    "inertia momentum gravity collision",
    "stagger letters words reveal",
    "stack layers depthstack cover carousel",
    "flip reorder masonry morph filter standard",
    "shared view container curtain",
    "glass glow reflection spot",
    "mask curtain liquid split",
    "type scramble write",
    "border ring spinner loading",
    "swipe drag sheet slider",
    "custom trail preview scale cursorMask",
    "mesh grain blob distortion",
    "like success confetti check",
    "tooltip context dialog dropdown command",
    "label code hold error success",
    "push circle through view shared",
    "ticker count sortable reorder insert",
    "stream type words letters",
    "shape icon blob like",
  ].map((g) => g.split(" "));
  const match = groups.filter((a) => a.includes(item.id)).flat();
  return items
    .filter(
      (n) =>
        n !== item && (match.includes(n.id) || n.category === item.category),
    )
    .sort((a, b) => Number(match.includes(b.id)) - Number(match.includes(a.id)))
    .slice(0, 3);
}
