# Badenya — système de design

Charte commune au site public (`landing-page/`), à la console (`admin/`) et à l'app mobile (`mobile/`).
Direction : sobre, neutre, **un seul accent** (sarcelle, famille commune aux apps Schoman, GMAO,
Kollecta, Icakene). La couleur signale une action ou un état, jamais la décoration.

## Couleurs

| Rôle | Valeur | Usage |
|---|---|---|
| `accent` | `#0c8289` | action principale, élément sélectionné, lien actif, focus |
| `accent-hover` | `#0a6d73` | survol / pression de l'action principale |
| `accent-weak` | `#e7f3f3` | fond de l'élément sélectionné (menu, option choisie) |
| `on-accent` | `#ffffff` | texte sur accent |
| `ink` | `#17201f` | texte principal, chiffres |
| `ink-muted` | `#5a6563` | texte secondaire, libellés, icônes |
| `ink-subtle` | `#8b9492` | aide, placeholders, désactivé |
| `border` | `#e2e6e4` | séparateurs, bordures de champs et cartes |
| `surface` | `#ffffff` | cartes, tables, champs |
| `canvas` | `#f6f7f6` | fond de page |
| `success` | `#2f7a4f` | texte d'état « réussi / terminé / pour » |
| `danger` | `#b42318` | texte d'erreur, montant négatif, confirmation destructive |
| `warning` | `#9a5b06` | texte « en attente / en retard » |

Teintes de fond d'état (seulement si un fond est indispensable) : `success-weak #eef6f1`,
`danger-weak #fbeeec`, `warning-weak #fbf3e6`.

Exceptions admises : les pastilles de marque des opérateurs (Wave, Orange Money, MTN MoMo,
Moov Money), qui servent à les reconnaître.

## Règles

- Aucun dégradé, aucun texte en dégradé, aucune ombre colorée.
- Icônes en `ink-muted`, sans tuile de fond colorée. Une seule couleur par écran en plus des neutres : l'accent.
- États (statuts, types) : texte en couleur d'état précédé d'un point de 6 px, ou badge neutre
  (`canvas` + `ink-muted`). Pas de pastilles pleines multicolores. Ne pas répéter un état que le
  filtre courant rend évident.
- Actions destructives ou secondaires (Déconnexion, Signaler, Supprimer) : bouton fantôme ou
  lien en `ink-muted` ; le rouge n'apparaît que dans la boîte de confirmation.
- Un seul bouton plein (accent) par zone d'écran. Secondaire : bordure `border`, texte `ink`.
- Votes : boutons Pour / Contre / Abstention neutres (bordure + icône) ; le choix fait passe en
  accent. Barre de résultat : Pour en `accent`, Contre en `ink-muted`, abstentions en `border`.

## Typographie

- Web : **Inter** auto-hébergée (woff2 dans `public/fonts/`, `font-display: swap`), repli
  `system-ui`. Mobile : police système.
- Chiffres et montants : `font-variant-numeric: tabular-nums` (`fontVariant: ['tabular-nums']`
  en React Native), alignés à droite dans les tables, format `25 000 XOF`.
- Échelle : 12 / 14 / 16 / 20 / 24 / 32 (48 pour le titre du site public). Graisses 400, 500, 600.
- Libellés de colonnes : 12 px, 500, `ink-muted`, pas tout en capitales espacées.

## Forme et espace

- Rayons : 6 px (champs, boutons, cartes), 4 px (badges), 999 px seulement pour les points d'état.
- Bordure 1 px `border` plutôt qu'ombre ; ombre réservée aux menus flottants et modales.
- Espacements sur une grille de 4 px ; contenu admin à 24 px des bords, cartes à 16-20 px de padding.
- Focus visible : anneau 2 px `accent` décalé de 2 px.
