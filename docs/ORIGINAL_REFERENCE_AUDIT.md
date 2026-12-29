# Original reference audit — My Gas Station

Branch: `remake/original-reference-audit`  
Baseline: `main` at `78313f9ea35b5f518c3e3ebcc32ff5db987f5cb7`

## 1. Reference access

Target Yandex Games page: https://yandex.ru/games/app/moia-zapravka-559934

The user supplied a saved HTML copy of the Yandex Games page. Inspection of that file confirms:
- Game title: `Моя Заправка`.
- Yandex app ID: `559934`.
- Embedded runtime URL: `https://app-559934.cdn.games.yandex.net/559934/8fvll76spiot3ycp037m6w79le64zvtx/index.html`.
- The saved page references the game through a separate iframe document in its companion `*_files` folder. That companion folder and iframe document were not included in the uploaded artifact, so the uploaded HTML is a saved page shell, not a playable/offline copy of the game.
- The direct runtime endpoint could not be opened in the available research browser. Do not claim the game runtime or its source assets were downloaded or inspected.

### Additional visual references located

A RuStore listing for `Моя заправка: симулятор менеджера АЗС` by publisher Бурсин Михаил was found:
https://www.rustore.ru/catalog/app/com.bursincom.mygasstation

The listing contains five in-game promotional screenshots and appears closely related to the Yandex game (same name/theme, same developer identity, overlapping mechanics). Treat these as **provisional Android-edition visual references**, not as proof that every detail exactly matches the Yandex desktop/browser build. Validate layout differences against a live Yandex screenshot when available.

Observed in those screenshots:

1. Main gameplay view:
   - Isometric/raised three-quarter 3D camera.
   - Large paved forecourt with marked lanes, arrows and parking/vehicle areas.
   - A road runs along the edge of the property.
   - A wide green-and-white fuel-station canopy, multiple pumps, nearby small service buildings, perimeter fencing and a variety of cars/vans/trucks.
   - HUD includes a top-left status stack (day/time, money, reputation and an objective/task card), a right-side grid of management buttons, a lower-left fuel stock/price legend, and bottom playback/time controls.
2. Refuelling interaction:
   - Dark modal panel over the 3D scene.
   - Fuel grade and price per litre at the top.
   - Vehicle's requested fuel/quantity.
   - Horizontal fill progress with a marked target, current litres, and payment amount.
   - Prominent hold-to-refuel button and a separate receipt/finish button.
3. Construction view:
   - Same 3D station/camera with the build area visible.
   - Placement previews/labels on available lots.
   - Bottom actions include catalogue and done/confirm.
4. Expansion/nearby service view:
   - More developed station, multiple storefront/service units, vehicles and service/parking areas.
5. Development/upgrades view:
   - A dedicated `Развитие` panel with upgrade cards.
   - Pump level upgrades, self-service terminals and reservoir/station equipment.
   - Each upgrade card shows its effect/description, level progression and price.

Screenshots are accessible from the RuStore listing linked above. The Yandex saved HTML also contains a page-level video embed reference, but that external video runtime was not accessible in the research browser.

**Visual direction now has preliminary screenshot evidence, but not a verified desktop-browser screenshot.** Use the screenshot observations above as reference, while avoiding pixel-perfect claims until the user supplies a live Yandex desktop screenshot or recording.

## 2. Confirmed gameplay information

The Yandex Games listing confirms:
- Economic gas-station management simulator.
- Start with one pump.
- Purchase fuel, set sale prices, and personally serve the first drivers.
- Expand the site, build additional pumps and services, upgrade equipment, and hire staff.
- Monitor stock, expenses, income/profit, queues, and reputation.
- Advertising and service quality affect demand.
- Available service types include shop, car wash, coffee, tire service, detailing, EV chargers, and a shopping centre.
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
- Related Android listing/screenshots: https://www.rustore.ru/catalog/app/com.bursincom.mygasstation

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

- The present scene is procedural placeholder geometry, not yet a verified visual match.
- Current UI tabs and layout were designed independently and have not been matched against the available reference screenshots.
- There is no verified opening/new-game screen.
- The current refuelling flow does not implement the complete verified target-marker + overfill warning + tip + receipt sequence.
- The queue/day flow has not been verified against the original timing and penalties.
- The current game does not implement a verified Esc pause menu.
- The current day summary is not yet confirmed to match the original day-end report.
- Exact upgrade catalogue, progression gates, prices, stock limits, employee roles, campaign durations, events, and competitor rules remain unverified.
- Browser-only local save is not the same as Yandex cloud saves.
- The available visual screenshots appear to be from a related Android edition; confirm browser/desktop differences before claiming an exact match.

## 5. Next implementation and reference checks

The five RuStore screenshots are enough to begin a first visual alignment pass for the overall scene composition, HUD, refuelling modal, construction view and development panel.

Still useful from the live Yandex browser build:
1. Full-screen initial station view, to confirm browser HUD proportions and the exact first-game scene.
2. End-of-day report screen.
3. Staff and finance screens (the RuStore screenshots do not show these in detail).
4. Short recording of a customer order from selection to receipt, including camera movement.

Implementation should proceed in this branch. Keep `main` untouched until visual comparison, gameplay checks, mobile layout checks and production build all pass.
