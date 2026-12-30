# The look: stained glass

Everything is cut from panes of colored glass, joined by dark lead and lit from behind. A room is unlit when it is lost, its
panes light up from where foes fall, and light pours through all of it once it is clear.

- `chapel-lit.jpg` and `chapel-dark.jpg` are what to aim for. `family.jpg` and `bellguard-poses.jpg` are older and painted:
  take only the shapes and the characters from them, not the way they are drawn.
- What can be stood on has a lip of bright gold. The far wall stays dark and calm, also when it is lit.
- Heroes and foes are glass too, always lit, with thicker lead than what is behind them.

`paint.js`, `glass.js` and `chapel.js` made the pictures: load them in this order in a page with a canvas, and call
`glassroom()` or `glassdark()`. `glass.js` is the painter: `pane` cuts a shape into panes, and `shade` lays the lead and the
light. They are for reference, and the game doesn't use them.
