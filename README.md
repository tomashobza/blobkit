# [![Blobkit — Expressive SVG characters for React](https://raw.githubusercontent.com/tomashobza/blobkit/main/assets/banner.png)](https://tomashobza.github.io/blobkit/)

Two eyes, one wobbly silhouette. A small React library for expressive SVG characters that blink, breathe and follow the pointer. React is the only runtime dependency.

## [Try the playground](https://tomashobza.github.io/blobkit/)

Run `npm ci` and `npm run dev` in this repository. Click a character to change its expression, or pick an emotion for the whole group.

## Use in a React app

This preview is available from source. Run `npm pack` in this repository, then run `npm install /path/to/blobkit-0.1.0.tgz` in your React 18 or 19 app.

```jsx
import { Blob } from 'blobkit'
import 'blobkit/style.css'

export function Companion({ done }) {
  return (
    <Blob
      seed="astra"
      personality="curious"
      state={done ? 'celebrating' : 'thinking'}
      size={120}
      emotion={done ? 'happy' : 'calm'}
      followCursor
    />
  )
}
```

Keep the component mounted as the emotion changes so the eyes and body can spring into the next pose.

| Prop | Behavior |
| --- | --- |
| personality | balanced (default), shy, energetic, sleepy or curious. Sets posture and tempo. |
| state | idle (default), listening, thinking, speaking or celebrating. Sets the current action. |
| seed | A string or number picks a repeatable shape, color, contour and blink timing. |
| shape | Override with round, square, cloud, triangle, bean, diamond, drop or oval. |
| color | Any SVG fill color. Choose a color that contrasts with white eyes. |
| emotion | calm (default), happy, sad, angry, surprised, wink, skeptical, confused or sleepy |
| size | SVG width and height in pixels or a CSS length. Omit to size with CSS. |
| className | CSS class on the SVG. |
| followCursor | Defaults to true. Turn off to keep the gaze centered. |
| autonomous | Off by default. When idle, glance around after 4–7 seconds of inactivity, then nap until pointer or keyboard activity. The selected emotion returns on wake. |
| draggable | Off by default. Pull to stretch and release to spring back. On touchscreens drag horizontally to keep vertical scrolling available. |
| paused | Show a still expression and disable tracking. |
| eyesOnly | Draw just the expression in currentColor, useful for controls. |

Without a seed or overrides the character is round and near black. Import the stylesheet once for breathing, personality and agent motion.

Drive `state` from your app. Listening nods, thinking glances upward, speaking pulses and celebrating jumps. Each action loops until you change it. Speaking is a visual rhythm without microphone access or audio synchronization. Set `state="idle"` to return to the character’s usual behavior. The expression stays independent.

 The SVG is decorative and respects reduced motion on mount. Pair it with a text label if the expression conveys important information.

## Development

- `npm test` checks seeded rendering and all 72 shape and emotion combinations.
- `npm run build` builds the ESM library in lib and the static playground in dist.

MIT © Tomáš Hobza
