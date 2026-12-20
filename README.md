# AI Video Editor Portfolio

A responsive, single-page portfolio made with plain HTML, CSS, and JavaScript. No build step or dependencies are required.

## Run locally

The project list is loaded from `videos.json`, so serve the folder over HTTP instead of opening `index.html` directly:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Add a video

Edit `videos.json` and add one object to the array. Keep the same fields as the example entries:

```json
{
  "title": "Project title",
  "description": "A short, specific description.",
  "category": "Reels",
  "tools": ["Runway", "Premiere Pro"],
  "thumbnail": "https://example.com/thumbnail.jpg",
  "thumbnailAlt": "Describe what is shown in this image",
  "videoUrl": "https://youtu.be/VIDEO_ID",
  "year": "2026"
}
```

Use a YouTube/Vimeo URL or an MP4 path such as `videos/project-name.mp4`. Place local MP4s in `videos/`; the hero reel uses `videos/hero-reel.mp4`. Video files are lazy-loaded in the project modal, and thumbnails use native image lazy loading. Replace the sample project entries and images with your own before publishing.

## Personalize

- Name and city are set to Anand and Jaipur. Replace `[TAGLINE]`, `[EMAIL]`, and any remaining social URL placeholders in `index.html`.
- Anand's resume is uploaded as `Anand-Prajapat-Resume.pdf`.
- Replace the comparison images with your matching raw and final frames.
- Add your muted 10–15 second hero loop at `videos/hero-reel.mp4`. The poster image remains visible until then.
- Update the page title, meta description, and Open Graph image in `index.html`.

## Deploy

Deploy this folder as a static site with Netlify, Vercel, or GitHub Pages. No build command is needed; use the project root as the publish directory. Ensure `videos.json`, `styles.css`, `app.js`, and any local assets are included in the deployment.
