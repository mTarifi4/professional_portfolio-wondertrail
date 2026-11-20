# Demo checklist

Walk through this on the deployed Amplify URL (not localhost) before every demo, on the device you will present
from.

## 1. Devices and browsers

| Device | Browser | Expect | Checked |
| --- | --- | --- | --- |
| Desktop or laptop | Chrome | Full flow works; this is the primary demo setup | [ ] |
| Mac | Safari | Full flow works; page turns are smooth | [ ] |
| iPad, landscape | Safari | Full flow works; swipe turns pages (not yet tested on a real device) | [ ] |
| iPad, portrait | Safari | "Please turn your tablet sideways" warning, then the app | [ ] |
| Any phone | Any | "WonderTrail works best on a tablet or computer" warning fades after 4 s; the app stacks into one column | [ ] |

## 2. Password

- [ ] Open the URL in a private window: the browser asks for the Amplify username and password.
- [ ] The password works and lands on the welcome screen.
- [ ] Have the username and password ready to share with the investor ahead of time.

## 3. Click-through script

1. **Welcome:** press **Find my books** with no name. A friendly error appears under the name field.
2. Keep the Cookie Scout hero, type a name (try one with an accent, like `Zoë`), pick 8 years old, and press
   **Find my books**.
3. **Bookshelf:** "Pick your adventure, Zoë." Cookie Scout (6–8) has the "Just right for you" ribbon. Open it.
4. **Reader:** the cover reads "Featuring Zoë". Press **Open the book** (or →, or swipe).
   - Zoë's name appears in the speech bubbles, on white patches over the printed dialogue.
   - Turn the pages to the end. The gold button reads **Finish**.
5. **Quiz:** answer one question wrong. The feedback box names the correct answer and explains it.
   - Finish all 3 questions and press **See my results**.
6. **Results:** "Zoë, you got 2 of 3!" with the skills practiced.
   - Press **Read the other book** (the Quantum Maze, with text inside empty bubbles), read it, and do its quiz.
7. Press **Start over**. You are back on the welcome screen.
8. Refresh the page on the shelf: you stay on the shelf. Paste `/shelf` into a new private window: you are sent
   to the welcome screen.
9. Add `?debug=1` to a reader URL. Every bubble shows a red outline and its id, with `WWWWWWWWWWWW` fitting inside.

## 4. Before the meeting

- [ ] Run the full click-through once on the presenting device and network, so the images are cached.
- [ ] Close other tabs. Turn off notifications and screen-saver.
- [ ] Zoom the browser to 100%.
- [ ] Use a window in landscape, at least 1024 × 700.

## 5. If something breaks live

| Symptom | Do this |
| --- | --- |
| "Oops, let's start again" screen | Press **Start again**. The profile is kept, so you only need to press Start. |
| Stuck on a screen or a blank page | Go to the site's root URL (`/`) and refresh. |
| Images slow to appear | Wait a few seconds: the cover shows "Loading…" while it loads. Next time, run the click-through once beforehand to warm the cache. |
| Asked for the password again | It is per browser session. Re-enter it. |
| "Turn your tablet sideways" on a laptop | The window is taller than it is wide. Make it wider or maximise it. |
| Text spills out of a bubble | Note the bubble id from `?debug=1` and fix its box or `maxChars` in the story JSON after the demo. |
