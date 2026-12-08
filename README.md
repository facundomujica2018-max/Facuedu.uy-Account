# Facuedu.uy Account
1. `npm install && npm start` para probar la app.
2. Firebase: activá Auth (Google + Enlace de correo), creá Firestore y pegá `firestore.rules`. Agregá tu dominio de GitHub Pages/Netlify en Auth > Dominios autorizados.
3. GitHub Pages: Settings > Pages > Branch main, carpeta `/docs`. Poné la URL de `docs/login/` en `config.json` (loginUrl).
4. Builds: `git tag v1.0.0 && git push --tags` (Windows .exe, macOS .dmg/.pkg, Linux .AppImage/.deb).
