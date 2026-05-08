# QR permanente para URLs

Aplicación web estática, moderna y responsive para generar códigos QR a partir de una URL.

URL pública: https://fmoix.github.io/qr-url-permanente/

El QR codifica directamente la URL ingresada por el usuario. No usa redirecciones, backend, base de datos, servicios externos ni fechas de vencimiento. Si se imprime, seguirá funcionando mientras la URL original siga existiendo.

## Funcionalidades

- Ingreso o pegado de URL.
- Normalización automática cuando falta `https://`.
- Validación de URLs vacías o inválidas.
- Previsualización del QR en canvas.
- Descarga en PNG, JPG y WEBP desde canvas.
- Descarga en SVG como archivo SVG real.
- Diseño dark theme responsive para mobile y desktop.

## Desarrollo local

```bash
npm install
npm run dev
```

Vite mostrará una URL local para abrir la app en el navegador.

## Build

```bash
npm run build
```

El resultado queda en `dist/`.

## Preview del build

```bash
npm run preview
```

## Deploy en GitHub Pages

El proyecto incluye un workflow en `.github/workflows/deploy.yml`. Cada push a `main` instala dependencias, ejecuta `npm run build` y publica `dist/` en GitHub Pages.

En el repositorio de GitHub, configurá Pages con `Source: GitHub Actions` desde `Settings > Pages`. También se puede hacer con GitHub CLI:

```bash
gh api --method POST repos/OWNER/REPO/pages -f build_type=workflow
```

Luego, para desplegar:

```bash
git add .
git commit -m "Initial QR generator"
git push origin main
```

Después de que termine la acción, la web queda publicada en GitHub Pages.

## Permanencia de los QR

Los QR generados no expiran porque no apuntan a una URL intermedia. Cada QR contiene exactamente la URL normalizada que se ingresó en la herramienta.
