# JUDEATH — Interactive Universe

A self-contained static website source project for a dark, cinematic, interactive 3D space experience.

## Files
- `index.html` — page structure and content
- `style.css` — responsive visual design
- `main.js` — Three.js scene, stars, nebulae, planets and interactions

## Run locally
Because `main.js` uses JavaScript modules, run the folder through a local web server (not by double-clicking `index.html`).

With Python installed:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## Publish for free with GitHub Pages
1. Create or sign in to a GitHub account.
2. Create a new **public** repository named `judeath` (or `<your-username>.github.io` for a user-site URL).
3. Upload `index.html`, `style.css`, and `main.js` to the repository root.
4. Open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. GitHub will show the published URL after deployment.

## Ownership and third-party resources
You own and may modify the original website source files in this project. GitHub Pages provides free static hosting subject to GitHub's current terms and limits. The 3D engine is loaded from the Three.js CDN and fonts from Google Fonts; those are third-party services with their own licenses/terms. If you want a fully offline build, download and vendor those dependencies and their licenses into the project.

No paid API key or backend is required.
