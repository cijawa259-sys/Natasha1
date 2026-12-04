# Natasha Camera

A simple browser-based camera app. It uses the device camera, lets you take a photo, preview it, switch cameras, and download the image.

## Run locally

Because camera access requires a secure context, serve the app with HTTPS or from `localhost`:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Browser requirements

- A browser that supports `navigator.mediaDevices.getUserMedia`
- Camera permission
- HTTPS or localhost