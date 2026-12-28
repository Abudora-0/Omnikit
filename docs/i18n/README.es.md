# OmniKit

[English](../../README.md) · Español

Un conjunto de herramientas para imágenes, PDF y texto que puedes alojar tú mismo. Los descargadores de vídeo y audio solo funcionan en tu propio servidor.

Sitio web: [omniikit.vercel.app](https://omniikit.vercel.app)

Esta es una traducción resumida. El detalle completo está en el [README en inglés](../../README.md).

## Qué hace

- 46 herramientas, de las que 45 funcionan hoy. Unlock PDF todavía no está disponible.
- Cambia el tamaño, el formato y el color de las imágenes, y quita fondos.
- Une, divide, gira y comprime PDF. No acepta archivos protegidos con contraseña.
- Convierte audio a MP3 o WAV, quita el ruido de una voz y mejora grabaciones habladas, todo en el navegador.
- Códigos QR, JSON, Base64 y otras utilidades de texto.
- En tu servidor: descargas de YouTube, Instagram, TikTok, X, Reddit y Spotify.

## Instalarlo en tu servidor

```bash
git clone https://github.com/Abudora-0/omnikit.git
cd omnikit
cp .env.example .env
touch services/worker/cookies.txt
docker compose up -d --build
```

Antes de arrancar, define `ACCESS_PASSWORD` en `.env`. Sin ella, cualquiera que conozca la dirección puede usar tu servidor. Pon el servidor detrás de HTTPS.

Los descargadores son solo para uso personal. Usarlos puede incumplir las condiciones de esos sitios o las leyes de derechos de autor.

## Licencia

© 2026 Muhammad Abdullah. Todos los derechos reservados. Puedes leer el código y ejecutarlo para tu uso personal. Para publicarlo o venderlo necesitas permiso por escrito. Consulta [LICENSE](../../LICENSE).
