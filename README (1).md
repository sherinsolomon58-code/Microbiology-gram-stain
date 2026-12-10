# Gram Stain Identifier

A mobile-friendly, GitHub Pages-ready educational web app.

## Files
- `index.html` — app layout and sections
- `styles.css` — responsive design
- `app.js` — image upload, demo images, colour estimation, clear and download actions
- `manifest.json` — installable web app metadata
- `service-worker.js` — basic offline caching

## Run locally
Open `index.html` in a modern browser. For service-worker/offline support, serve the folder through a local web server or GitHub Pages (service workers require HTTPS or localhost).

## Publish with GitHub Pages
1. Create a new GitHub repository.
2. Upload all five app files into the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select your main branch and `/ (root)`, then Save.
6. Open the published Pages URL.

## App functions
- Upload JPG, PNG or WEBP microscope images.
- Load illustrative purple and pink demo images.
- Analyze the relative amount of purple and pink pixels.
- Show a result, colour percentages and an educational explanation.
- Clear the current image and download a text result.

## Important limitation
This uses a simple colour heuristic, not a trained image-recognition model. Lighting, camera white balance, stain intensity, background, labels and image quality can affect the estimate. It does not identify bacterial species and must not be used for patient diagnosis or to replace trained microscopy interpretation.
