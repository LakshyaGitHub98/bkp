# V2 mobile profile

Measured the production preview with `node scripts/phone-profile.mjs`. The browser was Chromium with a fresh mobile context, a 360 × 640 viewport, touch enabled and device pixel ratio 2. The network used a 10 Mbps downstream cap, 3 Mbps upstream and 80 ms latency. Rendering used desktop SwiftShader. This is a repeatable development check. Physical Android and iOS performance remains unverified.

| Measurement | Result |
| --- | ---: |
| Navigation to visible Play V2 control | 1.019 s |
| Transfer at title after network settled | 1,053,560 bytes |
| Skip prologue to visible walk control | 1.234 s |
| Cumulative transfer at first office encounter | 2,747,194 bytes |
| All production files on disk, including legacy modes | 8,304,143 bytes |
| Mean animation rate over 120 frame intervals | 39 FPS |
| 95th percentile frame interval | 33 ms |

The two timings isolate different transitions. They exclude time spent reading dialogue. The frame sample starts with guided movement from the pantry to the team huddle and includes the idle frames after arrival. It measures browser animation callbacks. A 33 ms percentile cannot establish a minimum frame rate. The 60 FPS goal was missed in this run.

V2 loads the campaign when selected, fetches character models when they approach the camera and opens the fight module on demand. On small displays the office and fights render without multisample antialiasing and adapt the resolution between 75% and 100% of CSS dimensions. Input, dialogue and controls remain at browser resolution. Vite reports large bundles for the shared Three.js entry and the older Phaser fight.

To repeat, run `npm run build` and serve the result using `npm run preview -- --port 5199`. In another terminal run `node scripts/phone-profile.mjs`. Avoid concurrent browser tests during measurement. For device sign-off, repeat the office route and both fights on hardware and inspect the slowest frames as well as the average.
