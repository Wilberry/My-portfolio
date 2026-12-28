# Portfolio reference design

A standalone, dependency-free recreation of the visual and motion direction shown in the supplied portfolio reel by **ux_by_ayush**. Built from scratch as a reference study before personalizing it for Nkwa Wilson Chinedu. It is not the original designer's HTML, and no claim of pixel-perfect identity is made.

All displayed names, employers, role dates, metrics, case studies, collaboration cards, illustrative people and contact details are sample content, not biographical or client claims. Original generated imagery is included. The contact buttons intentionally open a local placeholder dialog rather than submitting information. No analytics, back end, external calls, API keys or installation are required. Do not publish as an actual personal portfolio until the profile, work history, contact routes and claims are verified and replaced.

## Run

Open `index.html` directly in a modern browser, or serve the entire repository root:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`. Keep the complete `assets/` directory alongside all four CSS/JS files, the favicon and HTML. No compilation step.

## Structure and customization

- `index.html`: navigation, hero, introductory copy, experience layout, toolkit, people, contact and footer.
- `style.css`: layout, typography, card styling, responsive breakpoints, initial animations.
- `motion.css`: reference-specific letter roll, scroll-linked project index, mobile sticky stack, experience reveal, radial toolkit, flight-to-pin map choreography, contact and wordmark animation.
- `app.js`: hero state, project and tool data, city data, navigation and dialogs.
- `motion.js`: experience content and cycling, work index, orbit motion, progressive map interaction, and footer letters.
- `assets/`: generated illustrative portrait, six unique project photographs, six fictional collaborator images, and the world outline SVG.
- `favicon.svg`: temporary brand mark.

When customizing: update the identity and contact details in HTML, portrait and case images in assets, the project/tool/city datasets in app.js, and the experience array and wordmark in motion.js. Only include approved factual claims; replace generated imagery with approved photos or true product screenshots as appropriate. The static map uses an equirectangular projection; update pin positions and settled-card coordinates together for new cities.

## Source and attribution

Design inspiration: [ux_by_ayush reference reel](https://www.instagram.com/reel/DhcHaC1zo5-/). Development is original independent implementation; sample concepts and generated photos are illustrative. World land outlines derived from the public-domain [Natural Earth 1:110m land dataset](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) (source Git blob `04811d72fff2701ec67587e30ad8942675b511e3`); no remote map service. Technology names/marks identify illustrative tools, not endorsement.

## QA

See `QA.md` for the final reference study's acceptance evidence and boundaries.
