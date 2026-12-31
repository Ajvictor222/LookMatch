# LookMatch

A private, guest-first style guide built with Next.js, TypeScript and Tailwind. Choose a shape manually or use MediaPipe in the browser. Hair and eyewear suggestions follow the selected shape. Colors follow the occasion.

## Development

Use Node 22.18+ or 24. Run npm install, npm test, npm run build and npm run dev. Open http://localhost:3000. Commit the generated lockfile after checking the build.

## Privacy and limitations

No photo storage or upload endpoint. The browser requests model assets from jsDelivr and Google, exposing ordinary request metadata. Shape thresholds are experimental. Test on varied devices, lighting, hair textures and face shapes before launch. Verify single-face, multiple-face, corrupt image, offline fallback and reset flows in a browser.

## Next milestone

Guest mode needs no credentials. For optional saved guides, connect a dedicated Supabase project and copy .env.example to .env.local. Implement authentication and per-user row policies before persisting any preferences. Keep selfies and landmarks out of the database.
