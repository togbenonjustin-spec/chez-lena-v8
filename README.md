# Chez Lena — God Power House (v8)

Site vitrine du salon et du centre de formation. Version 8 : prestations, galerie 3D,
idées de styles, parcours, pré-inscription et prise de rendez-vous.

## Contenu
`index.html` · `assets/{css,js,img,fonts,icons}` · `vercel.json` · `robots.txt` · `sitemap.xml`

Aucune dépendance, aucune compilation. Site 100 % statique.

## Développement local
```bash
python3 -m http.server 8080     # puis http://localhost:8080
```

## Particularités
- Images en WebP responsives (480 / 800 / 1200 px) avec `srcset`.
- Polices Cardo et DM hébergées localement.
- Étoile 3D en WebGL sur la page d'accueil (désactivée si le navigateur ne supporte pas, et en mode « animations réduites »).
- Ambiance sonore synthétisée par Web Audio API — aucun fichier audio.
- Les formulaires n'envoient pas d'e-mail : ils composent un message WhatsApp.

## Déploiement
Vercel : framework « Other », **aucune commande de build**, répertoire de sortie vide.

## État
- [x] Images extraites et optimisées
- [x] Photo de la personne retirée de la galerie
- [ ] Nom de domaine personnalisé
- [ ] Tarifs et dates de rentrée (à renseigner dans le HTML)
