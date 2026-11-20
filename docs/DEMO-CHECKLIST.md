# Demo checklist

Walk through this on the deployed Amplify URL (not localhost) before every demo, on the device you will present
from.

## 1. Devices and browsers

| Device | Browser | Expect | Checked |
| --- | --- | --- | --- |
| Desktop or laptop | Chrome | Full flow works; this is the primary demo setup | [ ] |
| Mac | Safari | Full flow works; page turns are smooth | [ ] |
| iPad, landscape | Safari | Full flow works; swipe turns pages (not yet tested on a real device) | [ ] |
| iPad, portrait | Safari | "Please turn your tablet sideways" | [ ] |
| Any phone | Any | "StoryBook works best on a tablet or computer" | [ ] |

## 2. Password

- [ ] Open the URL in a private window: the browser asks for the Amplify username and password.
- [ ] The password works and lands on the welcome screen.
- [ ] Have the username and password ready to share with the investor ahead of time.

## 3. Click-through script

1. **Welcome:** press **Start** with nothing filled in. Two friendly errors appear.
2. Type a name (try one with an accent, like `Zoë`), pick an age from 6 to 8, and press **Start**.
3. **Bookshelf:** "Hi Zoë!". The 6–8 book has the "Just right for you" badge. Open it.
4. **Reader:** the cover appears quickly. Press → (or the right button, or swipe) to open it.
   - The name appears in the speech bubbles, and the text sits inside each bubble.
   - Read to the end. The last button reads **Finish**.
5. **Quiz:** answer one question wrong. The right answer is shown, with an explanation.
   - Finish all 3 questions.
6. **Results:** "Zoë, you got 2 of 3!" with skill badges.
   - Press **Read the other book**, read it, and do its quiz.
7. Press **Start over**. You are back on an empty welcome screen.
8. Refresh the page on the shelf: you stay on the shelf. Paste `/shelf` into a new private window: you are sent to the welcome screen.
9. Add `?debug=1` to a reader URL. Every bubble shows a red outline with the text inside it.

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
