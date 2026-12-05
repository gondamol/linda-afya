# Model card: test-strip photo reader (research prototype)

| | |
|---|---|
| **Code** | `src/labs/rdt-reader/` (feature flag, off by default) |
| **Output** | A suggested reading: control and test line seen / control only / invalid / unreadable, with a confidence note |
| **Method** | Hand-written image processing on the phone (column darkness profile, peak detection); no machine-learning model |
| **Data** | Synthetic strip images generated in code only |
| **Tests** | `src/labs/rdt-reader/__tests__/` |

## Intended use

Research only: to study whether a phone can help CHPs read lateral-flow strips consistently. **Research prototype. Not for clinical decisions.**

## Not for

- Deciding what a result means, diagnosing, or treating. The reader never names a disease or says "positive" or "negative".
- Use without a CHP: the CHP must confirm or override every suggestion before it is saved.
- Any specific test brand or disease. It reads lines, not results.

## Performance

On synthetic strips only, it reads at least 97% of clear cases correctly, and it never reads a missing control line as valid. **There is no evidence on real strips.** Real photos have glare, shadows, tilted strips, coloured backgrounds and very faint lines that the synthetic images do not reproduce.

## Known limits

- The strip must be framed roughly as the on-screen guide shows (test left, control right, across the middle). There is no automatic strip detection or rotation.
- Faintness is judged relative to the control line. A very faint real test line may be read as absent; the reader flags borderline peaks for a second look but cannot guarantee it.
- The parameters were tuned on synthetic images. See the README in the code folder for the validation needed before any real use.

## Privacy

Analysed on the phone. The image is never uploaded or stored, and EXIF metadata is discarded with the file. Only the confirmed result is kept, on the phone.
