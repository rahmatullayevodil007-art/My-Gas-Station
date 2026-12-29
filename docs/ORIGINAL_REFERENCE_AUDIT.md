# Original reference audit — My Gas Station

Branch: `remake/original-reference-audit`  
Baseline: `main` at `78313f9ea35b5f518c3e3ebcc32ff5db987f5cb7`

## 1. Reference access

Target: https://yandex.ru/games/app/moia-zapravka-559934

The Yandex Games text listing is accessible through indexed page content, but the embedded game runtime did not open in the available research browser. The screenshot found on a third-party mirror is an app/logo image, not a gameplay screenshot. A different search image titled "My Gas Station" belongs to an unrelated game and must not be used as a visual reference.

**Do not infer exact scene proportions, 3D art style, camera angle, HUD placement, colors, or model designs from the textual listing.** Obtain actual in-game screenshots or a screen recording from the user before attempting a visual match.

## 2. Confirmed gameplay information

The Yandex Games listing confirms:
- Economic gas-station management simulator.
- Start with one pump.
- Purchase fuel, set sale prices, and personally serve the first drivers.
- Expand the site, build additional pumps and services, upgrade equipment, and hire staff.
- Monitor stock, expenses, income/profit, queues, and reputation.
- Advertising and service quality affect demand.
- Available service types include shop, car wash, coffee shop, tire service, detailing, EV chargers, and a shopping centre.
- Missions, random events, competition for customers, and eventually acquiring the neighbouring gas station to build a network.
- To serve a customer: select the waiting car or pump, select the required fuel type, hold the refuel control, and stop at the requested number of litres.
- Prices, construction, upgrades, staff, and advertising have separate management screens.
- Camera: drag to move, mouse wheel to zoom, two-finger gesture on touch.
- Esc opens pause on desktop.
- Cloud saves are listed as supported by Yandex Games.

Secondary gameplay instructions from the Igroutka mirror add these described steps:
- The order displays the requested fuel grade and litres.
- Hold the refuelling control until the fill indicator reaches the target marker; avoid overfilling.
- Incorrect filling triggers a warning.
- Accurate filling gives a tip.
- Issue a receipt to release the car and serve the next customer.
- Drivers become upset if the queue moves too slowly.
- End-of-day report shows income, expenses, and penalties for dissatisfied customers.

Sources:
- Yandex Games listing: https://yandex.ru/games/app/moia-zapravka-559934
- Secondary gameplay description: https://igroutka.ru/igry-simulyatory/59324-moya-zapravka.html

## 3. Existing repository audit (baseline)

Current root files:
- `index.html`
- `styles.css`
- `game.js`
- `scene3d.js`
- `README.md`

Current app sections:
- Station
- Prices
- Build
- Staff
- Marketing
- Finance
- Tasks

Existing technical foundations:
- Three.js WebGL renderer and perspective camera.
- Procedural station meshes, canopy, pumps, store, trees, road and cars.
- Camera orbit, wheel zoom, touch pinch zoom, and resize observer.
- Customer queue, manually held refuelling action, five fuel categories, prices, stock procurement, construction, staff, advertising, finance log, tasks, random events, local browser save.

## 4. Important gaps found

The current game is **not yet a faithful recreation**. This audit intentionally does not guess the missing original details.

- The present scene is procedural placeholder geometry, not a verified visual match.
- Current UI tabs and layout were designed independently and have not been matched against original screenshots.
- There is no verified opening/new-game screen.
- The current refuelling flow does not implement the complete verified target-marker + overfill warning + tip + receipt sequence.
- The queue/day flow has not been verified against the original timing and penalties.
- The current game does not implement a verified Esc pause menu.
- The current day summary is not yet confirmed to match the original day-end report.
- Exact upgrade catalogue, progression gates, prices, stock limits, employee roles, campaign durations, events, and competitor rules remain unverified.
- Browser-only local save is not the same as Yandex cloud saves.

## 5. Next required reference material

Before the visual rebuild, collect:
1. Full-screen image of the original game at the initial station view, with the complete HUD visible.
2. Full-screen image of the customer/refuelling interaction, including the fuel selection and target marker.
3. Image of the end-of-day report.
4. Image of the construction/build screen.
5. Image of the upgrades/staff/price screen (or a short recording switching between them).
6. Short recording of a full customer order from selection to receipt, including camera movement.

Once these references are available, record measurements and implement the visual changes in this branch. Do not merge to `main` until the build and gameplay checks pass.
