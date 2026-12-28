# OmniKit

[English](../../README.md) · Français

Une boîte à outils pour les images, les PDF et le texte, que vous pouvez héberger vous-même. Les téléchargeurs de vidéo et d'audio ne fonctionnent que sur votre propre serveur.

Site : [omniikit.vercel.app](https://omniikit.vercel.app)

Ceci est une traduction abrégée. Tous les détails sont dans le [README en anglais](../../README.md).

## Ce qu'il fait

- 46 outils, dont 45 fonctionnent aujourd'hui. Unlock PDF n'est pas encore disponible.
- Redimensionner, convertir et retoucher les couleurs des images, supprimer l'arrière-plan.
- Fusionner, découper, faire pivoter et compresser des PDF. Les fichiers protégés par mot de passe sont refusés.
- Convertir un son en MP3 ou WAV, réduire le bruit autour d'une voix et nettoyer un enregistrement vocal, le tout dans le navigateur.
- Codes QR, JSON, Base64 et autres outils texte.
- Sur votre serveur : téléchargement depuis YouTube, Instagram, TikTok, X, Reddit et Spotify.

## L'installer sur votre serveur

```bash
git clone https://github.com/Abudora-0/omnikit.git
cd omnikit
cp .env.example .env
touch services/worker/cookies.txt
docker compose up -d --build
```

Avant de démarrer, définissez `ACCESS_PASSWORD` dans `.env`. Sans elle, toute personne qui connaît l'adresse peut utiliser votre serveur. Placez le serveur derrière HTTPS.

Les téléchargeurs sont réservés à un usage personnel. Leur utilisation peut enfreindre les conditions de ces sites ou le droit d'auteur.

## Licence

© 2026 Muhammad Abdullah. Tous droits réservés. Vous pouvez lire le code et l'exécuter pour votre usage personnel. Le publier ou le vendre demande une autorisation écrite. Voir [LICENSE](../../LICENSE).
