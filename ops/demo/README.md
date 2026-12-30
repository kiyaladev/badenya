# Démonstration web de Badenya

La page `/login` charge les cinq profils depuis `/demo-api/profiles.json`. Les adresses en `@demo.badenya.test` utilisent le serveur dédié. La sélection du serveur et les jetons restent dans l’onglet. La déconnexion les efface. En dehors de la version web, le formulaire habituel reste disponible sans profils publics.

## Instance hébergée

- `badenya-demo-db.service` exécute MongoDB sur la boucle locale au port 27029 avec authentification et stockage dédié.
- `badenya-demo.service` exécute `dist/demo.js` dans `/var/lib/badenya-demo` sur la boucle locale au port 15068. Le dossier contient le package.json du backend et un lien node_modules vers les dépendances du dépôt.
- Le serveur utilise `/etc/badenya-demo.env` et la base `badenya_demo`. Les clés de session et le compte MongoDB ne sont pas partagés avec le site principal. Seul le mot de passe des profils fictifs est public.
- Le fichier `nginx.conf` du présent dossier est inclus dans le serveur HTTPS de Badenya sous le nom `/etc/nginx/snippets/badenya-demo.conf`. L’API accepte la consultation, la connexion, le renouvellement de session et la déconnexion.

## Vérification et mise à jour

Depuis la racine du dépôt, exécuter `node ops/demo/verify.mjs` pour contrôler les cinq connexions, les groupes visibles et la déconnexion.

Pour actualiser le code de l’API dédiée, compiler avec `./node_modules/.bin/tsc -p backend --outDir /var/lib/badenya-demo/dist`, puis redémarrer `badenya-demo.service`. Le serveur vérifie les cinq profils au démarrage.

Pour renouveler leur mot de passe commun, changer uniquement `SEED_DEMO_PASSWORD` dans la configuration dédiée. Depuis `/var/lib/badenya-demo`, exécuter `node --env-file=/etc/badenya-demo.env dist/seeders/seed.js` avec `BADENYA_PUBLIC_DEMO=true` dans ce fichier, puis redémarrer le service et relancer la vérification.
