# Tyler Seder · Portfolio

Static portfolio for [tylerseder.com](https://tylerseder.com). The home page, six case studies, printable résumé and custom error page run directly on GitHub Pages. No package installation or build step is required.

## Local preview

Run `python3 -m http.server 8080` from the repository root and open http://localhost:8080. Check desktop and phone layouts, keyboard navigation, motion preferences, project links, the interactive case studies and the downloadable résumé.

## Editing

- `index.html` contains the project gallery, technical specialties, experience, credentials and contact details.
- `styles.css` and `script.js` handle responsive layout, navigation, local time, motion preferences and the projected point cloud.
- `projects/` contains the individual case studies. The product, cloud, networking and triage demos use sample data only. They have no connection to internal systems.
- `resume.html` and `resume.css` provide the résumé and browser print layout. Update `Tyler-Seder-Resume.pdf` alongside the web version.
- `assets/` includes the existing portrait and new optimized WebP illustrations. The generated technology, landscape and automotive scenes are editorial artwork.
- Keep public page paths, the sitemap, canonical URLs and CNAME aligned when publishing updates. No private keys or API tokens are required.

## Version 3

The editorial homepage opens directly with a lightweight vector contour illustration. Motion preferences are remembered locally. Ambient audio is generated on demand and stops on page hide. The portfolio has no visitor analytics or advertising scripts.

Activity panels load public language totals and up to 100 recent default-branch commits only when selected. They contact GitHub directly without credentials or a referrer, with a 15-minute session cache. The public source links remain available if GitHub rate limits requests. The gallery uses labeled AI illustrations. Case-study screenshots come from the public sample apps.

The browser audit covers desktop and phone layouts. GitHub Actions runs the link checker, component suite and headless browser audit on pull requests, pushes to main and successful Pages deployments. The deployment check compares the served HTML to the commit. Review the Actions summary for page load measurements and axe results.

## Cybersecurity portfolio refresh

The homepage features Signal Desk and prioritizes security, identity and CTF work. Case studies include simplified workflow diagrams. Public examples use sample data and have no connection to internal systems.

The downloadable résumé is a compact PDF. After changing résumé content, update `resume.html` and `tools/build-resume.py`, then run `python3 tools/build-resume.py` with ReportLab installed. Review the generated one-page PDF before publishing.

## Editorial theme

The shared warm palette and split homepage layout live in `editorial.css`. The contour illustration is stored in `assets/contour-study.svg`. The social card can be rebuilt with `python3 tools/build-share.py` using Pillow and DejaVu fonts.

## Interactive artwork

The homepage renders a rotating wireframe knot in `hero-motion.js`. Drag it or use the arrow keys to rotate. The motion control pauses the animation and the site respects reduced-motion preferences. A static SVG is available when canvas is unavailable.

Run `python3 tools/build-art.py` to regenerate the original project illustrations and fallback artwork. Run `python3 tools/build-share.py` with Pillow and DejaVu fonts to rebuild the social card.
