# Aero Technology redesign

A responsive Next.js site that combines Aero Technology’s software offering, the editorial layout of the supplied Drive concept, and a TRACE-inspired real-time 3D portal sequence. Selected Work uses the four supplied client sites.

## Run locally

```sh
npm ci
npm run dev
```

The development server prints its local URL. Generate the static site with `npm run build` and preview that build with `npm start`. The deployable files are in `out/`. Set `AERO_SITE_URL` at build time to change the base URL used in social sharing metadata.

## Edit the site

- `app/content.ts` contains the site copy, chapter labels, services, solutions, projects, and enquiry options.
- `app/globals.css` and `app/stories.css` contain the theme, layouts, and scroll effects.
- `app/portal-scene.ts` defines the Three.js geometry, particle paths, and camera keyframes.
- `app/motion.tsx` binds the hero and gallery to native scrolling and adds mouse tracking to the laptops.
- `app/stories.tsx` contains the rotating product photographs.
- `app/service-film.tsx`, `app/why-evolution.tsx`, and `app/scroll-sequence.ts` contain the Services and Why Aero scroll sequences.
- `public/media/` contains the self-hosted artwork and project imagery.

The project brief stays in the browser. Visitors can copy it and submit it through the linked Aero enquiry form. Reduced motion and unavailable WebGL use static portal frames. The horizontal gallery expands into a normal project list in reduced motion. Browsers without CSS scroll timelines show the process film as a sequence of images.

## Image sources

- Aero Technology supplied the logo through its existing website.
- The supplied Drive archive provided the source for the blue-lit blueprint photo.
- The About photograph was created with built-in ImageGen and is displayed with its original coloring.
- The project cards use images and storefront screenshots from the four client websites supplied for the portfolio.
- The portal posters are stills of the project’s Three.js scene.
- The globe’s land coordinates use [Natural Earth’s land data](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/). Its connections illustrate the web development service.
- The process film uses blue-lit ImageGen illustrations for planning and testing and a photograph of a programmer for launch.
- The product previews use photographs from [Pexels](https://www.pexels.com/license/). ImageGen added blue lighting to selected source photographs. The photography illustrates each product category.

### Photography credits

- Business Platforms — [Nataliya Vaitkevich](https://www.pexels.com/photo/businesspeople-using-laptops-on-a-table-8062282/)
- SaaS Applications — [Shoper.pl](https://www.pexels.com/photo/laptop-z-wlaczonymi-statystykami-sklepu-internetowego-ecommerce-shoper-17485348/)
- Mobile Apps — [RDNE Stock project](https://www.pexels.com/photo/close-up-shot-of-a-person-holding-a-smartphone-7947951/)
- E-commerce Systems — [Kampus Production](https://www.pexels.com/photo/woman-sitting-at-the-table-and-packing-orders-7857532/)
- AI Assistants — [Jonathan Borba](https://www.pexels.com/photo/close-up-shot-of-an-alexa-echo-dot-14309805/)
- Automation Platforms — [Rodrigo Santos](https://www.pexels.com/photo/opened-program-for-working-online-on-laptop-3888149/)
- Internal Business Tools — [MART PRODUCTION](https://www.pexels.com/photo/people-using-their-laptops-7709201/)
- Cloud Systems — [Brett Sayles](https://www.pexels.com/photo/server-racks-on-data-center-4508751/)
- Process launch — [Jakub Zerdzicki](https://www.pexels.com/photo/close-up-of-programmer-typing-code-on-laptop-36496927/)

### About image prompt

> Create an elegant photoreal editorial photograph for the About section of Aero Technology's premium software studio website, landscape 4:3. Architecture photographed in real life: a low-angle view through a precisely engineered modern atrium of rectangular black steel ribs and pale silver brushed-metal floors, with one enormous plane of solid royal-blue translucent glass as the clear hero, extending from the floor toward the top right. The eye follows the repeating ribs toward a bright neutral white opening in the distance. Deep carbon black (#08090b), realistic brushed silver and neutral white, and one flat saturated luxury royal blue resembling #2f50d0. A controlled, high-end architectural image, dark but sharply legible, substantial physical construction, luxurious restrained color, tactile details and crisp verticals. All usable content in the frame's central two thirds, with no important detail near the crop edges. No lettering, logos, people, numbers, text, emblems, rainbow effects, cyan or orange, purple, gradients in the colored glass, illustration, fog or gamified sci-fi. Architectural editorial photography in the visual universe of a serious technology company.

### Process image prompts

> Photoreal horizontal 16:9 editorial image for the discovery and design chapter of Aero Technology, a software development studio. Close high oblique angle across a real charcoal desk in low-key studio light. A graphite mechanical pencil and one cropped human hand are annotating a wide cream sheet with hand-drawn structural UI wireframes, small boxed flows, and simple shapes without legible text. Behind it is a single low black monitor softly in focus showing a detailed grayscale website prototype with multiple responsive frames. The page, hand and monitor are grouped on the upper and right side. Keep lower left darker and free of essential objects for editorial type overlay. Look like a real software engineering team planning a web product. Restrained graphite, bone and subtle muted rust light. Natural camera texture with realistic tactile materials, practical workshop light. No added headlines, no watermarks or fake legible labels.

> Photoreal horizontal 16:9 editorial image for a software development company's build and test chapter. Over-the-shoulder, medium close view of a graphite laptop and dark external display in a real quiet software studio. Show a credible warm-gray web application with detailed sidebar, inventory or order cards and a small compact console or code editor beside it. A hand on the trackpad, practical desk lighting, black keyboard, light reflected in glass. Keep screen details and photographer focus across the central and right portion, with the lower-left dark and clear enough for later editorial text overlay. Same controlled carbon-black and warm grey palette as a cinematic technology studio, with a subtle terracotta glow and soft silver highlights. Authentic photography, no people staring at camera, no futuristic holograms, no prominent legible text, no overlaid typography, no logos or watermarks.

### Blue lighting edits

The built-in ImageGen edits shared this direction.

> Edit the supplied photograph in full color for Aero Technology. Preserve its recognizable composition, subject, objects, camera angle, dimensions, and realistic photography. Keep naturally colored skin, natural whites, and rich graphite shadows. Introduce convincing blue lighting through practical LEDs, reflections or daylight, and replace existing yellow, orange, amber or purple lighting with a strong clean royal blue around #1758df where appropriate. The scene must look photographed with blue lighting on location. Keep realistic three-dimensional details and good visibility.

- `solution-business-platforms-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Preserve the two colleagues at the desk. Use clean pale daylight plus a cobalt architectural light or reflected blue from the window. Keep the faces evenly lit and the white desk clean.
- `solution-saas-applications-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Preserve the fingers, laptop, and analytics dashboard. Change the purple and magenta chart accents to royal blue and use neutral daylight, blue reflections, and the blue sleeve as part of the genuine color composition.
- `solution-mobile-apps-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Preserve the hands and phone with its app screen. Use cool blue practical light in the background and a restrained blue reflection on the glass. Keep skin naturally toned and the phone screen readable.
- `solution-ecommerce-systems-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Preserve the small business packing orders, laptop, tape, and shipping box. Replace the warm tabletop styling with a deep blue work surface and add reflected blue fill in the background. Keep the cardboard natural kraft and the hands realistic.
- `solution-automation-platforms-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Retain the close-up of a software monitor and recognizable source code layout. Use a dark editor with clean royal-blue and white syntax highlights and blue ambient light. Avoid overly vivid cyan and altered display geometry.
- `solution-internal-tools-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Retain the real operations team, headsets, row of laptops and side angle. Use cool daylight with blue practical lighting along the desks and one subtle royal-blue wall reflection. Preserve the varied natural skin tones.
- `aero-process-design-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Retain the hand, laptop or monitor, pencil, paper wireframes and photo angle. Change the orange practical desk illumination to a crisp blue LED reflection. Keep the pencil lines, hands and neutral cream sheet legible. Keep the lower left calm and dark for a headline.
- `aero-process-build-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Retain the working software laptop, second monitor, hand and studio camera angle. Replace warm lamps and orange reflections with controlled royal-blue monitor and room illumination. Preserve neutral UI tones, keyboard details and the dark quiet lower left.
- `aero-blueprint-blue.webp` — Avoid monochrome, total blue tint, cyan, violet, neon-futuristic props, new logos or added text. Preserve the exact recognizable architecture and view of the facade. Keep steel and masonry realistic and neutral, with royal-blue evening light reflected in the glass and cool blue atmosphere in the sky. Preserve composition and perspective.

- `solution-cloud-systems-blue.webp` — Relight this real server-room photograph in full color for Aero Technology's cloud systems preview. Preserve the same identifiable server racks, center aisle, floor, equipment and camera perspective. Make a few existing ceiling and rack indicator LEDs emit a clean, saturated luxury royal blue #1758df, cooling the shadows with realistic blue reflections in metal and glass. Keep the upper aisle and silver rack frames legible under neutral white light. The result must feel photographed on location in full color. No grayscale, overall tint, cyan, violet, purple, new logos, text, graphics, or invented futuristic equipment.
