# Test-strip photo reader (research prototype)

**Research prototype. Not for clinical decisions.** It is kept separate from the app (`src/labs/`), behind a feature flag that is **off by default**, and every screen carries that label.

## What it does

A CHP photographs the result window of a lateral-flow test strip, or picks a synthetic sample. The reader **suggests** one of four readings, with a confidence note and plain-language reasons:

- control line seen, test line seen
- control line seen, no test line
- invalid (no control line: repeat the test)
- unreadable (too dark, too bright, blank or blurry: retake the photo)

It never names a disease, never says "positive" or "negative", and never gives a diagnosis or a dose. What a result means comes from the test's own instructions and the CHP's training. **The CHP must confirm the suggestion or choose a different reading before anything is saved.** The saved record shows whether they overrode it.

## Turning it on

Off by default. Turn it on with either:

- a build with `VITE_LABS_RDT_READER=true`
- the "Turn on for this phone (research use)" button on `/labs/rdt`, which stores the choice on that phone only

The screen is at `/labs/rdt` and is not linked from the app's menus.

## Privacy

- **On-device only.** The photo is decoded into pixels in the browser and analysed there (`analyze.ts`, a pure function). There is no network code in the prototype; a test checks that nothing is fetched.
- **No image is kept.** Only the pixels of the framing band are read. The file, and its EXIF metadata (location, time, device), are discarded straight away. Nothing about the image is saved or synced.
- **Results only, on this phone.** Confirmed readings go to local storage (`linda-afya:labs:rdt-readings`): suggestion, confidence, the CHP's reading, whether it was overridden, and whether the source was a sample or a photo. They are not linked to a member and never sync.

Because no image ever leaves the device, the per-image consent and EXIF-stripping steps needed for uploads do not arise. If a future version sends images anywhere, it must ask for consent for each image and strip metadata before sending, and the README privacy section must be updated.

## How it reads

1. Average the darkness of each pixel column across the middle rows of the result window, giving a 1-D profile.
2. Take the background from a low percentile, so wide blurry lines cannot drag it up, and estimate noise from the quietest columns.
3. Look for a peak in the control (C, right) and test (T, left) windows.
4. A line is "seen" when its peak is clearly above background and noise. A test line weaker than 30% of the control line is flagged as faint (low confidence). A smeared line means "blurry, retake", never "invalid".

The settings in `READER_SETTINGS` are image-processing parameters tuned on synthetic images. **They are not clinical thresholds and have not been tested on real strips.**

## Images

All sample images are **synthetic**, generated in code (`synthetic.ts`) with a seed: light paper with Gaussian-profile lines, noise, brightness and blur controls. No photographs of real tests or people are included, so no third-party licences apply.

## Tests

- `__tests__/analyze.test.ts`:
  - each named synthetic sample gets the expected reading
  - a 300-strip synthetic sweep reads at least 97% of clear cases correctly
  - a missing control line is never read as valid
- `__tests__/RdtReaderPage.test.tsx`:
  - off by default, with the label always shown
  - nothing saved until the CHP confirms or overrides
  - no image data stored, nothing fetched
  - no diagnosis words
  - no axe accessibility violations

## Before any real use

- Collect real strip photos under an approved protocol (ethics, consent, DPIA). Compare the reader's suggestions with trained readers and the manufacturer's reading. Report agreement by lighting, phone model and line strength.
- Tune or replace the method on that data, keeping CHP confirmation mandatory.
- Seek a regulatory view (Pharmacy and Poisons Board): reading a diagnostic test may make this a medical device.
