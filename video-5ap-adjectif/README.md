# Vidéo 5AP — L'adjectif épithète et l'adjectif attribut (Monsieur Halim)

Thème : les animaux sauvages · Durée cible : 14 min 50 · 16:9, 1920 × 1080

| Fichier | Contenu |
|---|---|
| `01-scenario-complet.md` | Scénario de production : découpage minuté des 10 étapes, narration FR + explications en arabe, textes à l'écran, animations, exercices avec corrigés vérifiés, texte du lion, trace écrite, signature, chapitres YouTube, check-list qualité |
| `02-prompts-visuels.md` | Banque de prompts (17 images, 4 animations, miniature) avec noms de fichiers et scènes d'utilisation |
| `animatic/index.html` | Animatique jouable (22 scènes, flèches ← → ou espace, lecture auto, plein écran) : code couleur grammatical, comptes à rebours, corrections animées. Sert de storyboard pour le monteur ou peut être enregistrée à l'écran (OBS) avec la voix |
| `03-prompts-bing.md` | Prompts courts prêts à coller dans Bing Image Creator, avec le nom de fichier de chaque image |
| `04-prompts-16-scenes.md` | Prompts corrigés pour générer les 16 scènes séparément, dans le style de la planche, avec le texte exact vérifié |
| `planches/` | Planche de 16 vignettes fournie par l'enseignant + `CORRECTIONS.md` (relecture pédagogique). Les vignettes découpées en 1920×1080 sont dans `animatic/planches/` et visibles via le bouton « Version planches illustrées » de l'animatique |
| `animatic/img/` | Déposer ici les images générées sous les noms de `02-prompts-visuels.md` ; elles remplacent automatiquement les cadres provisoires |

## Points à fournir par l'enseignant
- **Logo original** Monsieur Halim (le cartouche « logo original ici » est un emplacement, pas le logo).
- Voix off : enregistrer à partir de la narration du scénario (FR puis AR dans les passages indiqués).

## Scènes séparées (photos libres)
`scenes/out/` contient les **16 scènes finales en 1920×1080** (photo réelle + texte corrigé + code couleur), prêtes pour le montage. Elles sont aussi visibles dans l'animatique (bouton « Version scènes photo »).
- Régénérer : `cd scenes && node render.js` (Playwright).
- **Crédits obligatoires** dans la description YouTube : `scenes/photos/CREDITS.md`.
- Logo : la zone en haut à droite est laissée libre pour poser le logo original au montage.
