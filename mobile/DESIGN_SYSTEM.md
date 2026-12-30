# Système de design — app mobile Badenya

La charte qui fait autorité est **[../DESIGN.md](../DESIGN.md)**, commune au site public, à la
console et à l'app. Ce fichier ne fait que la traduire pour React Native / NativeWind. En cas de
désaccord, c'est `DESIGN.md` qui prime.

Résumé : sobre, des neutres, **un seul accent** sarcelle `#0c8289`. La couleur signale une action
ou un état, jamais la décoration. Il n'y a ni dégradé ni tuile colorée derrière les icônes.
L'app utilise la police système, et les chiffres sont tabulaires.

## Où vivent les couleurs

| Fichier | Rôle |
|---|---|
| `constants/palette.js` | Source unique : jetons clair / sombre, échelles `primary` et `gray`, pastilles des opérateurs. |
| `tailwind.config.js` | Expose la palette aux classes NativeWind. |
| `constants/Theme.ts` | `Colors.light` / `Colors.dark` pour les styles et les icônes. Exporte aussi `OperatorColors` et `tabularNums`. |
| `store/themeStore.ts` | `useThemeStore(s => s.colors)` renvoie les couleurs du thème actif. |

N'écrivez aucune couleur hexadécimale dans `app/` ni dans `components/`.

## Classes NativeWind

| Rôle de la charte | Clair | Sombre |
|---|---|---|
| canvas (fond de page) | `bg-gray-50` | `dark:bg-gray-950` |
| surface (carte, champ) | `bg-white` | `dark:bg-gray-800` |
| border | `border-gray-200` | `dark:border-gray-700` |
| ink (texte, chiffres) | `text-gray-900` | `dark:text-gray-50` / `dark:text-gray-100` |
| ink-muted (libellés) | `text-gray-600` | `dark:text-gray-300` |
| ink-subtle (aide) | `text-gray-500` | `dark:text-gray-400` |
| accent (texte, lien actif) | `text-primary-600` | `dark:text-primary-400` |
| accent (bouton plein) | `bg-primary-600 active:bg-primary-700` + `text-white` | idem |
| élément sélectionné | `border-primary-600 bg-primary-50` | `dark:border-primary-400 dark:bg-primary-950` |
| états (texte) | `text-success`, `text-warning`, `text-danger` | `dark:text-success-dark`, etc. |
| fond d'état (si indispensable) | `bg-danger-weak`, etc. | `dark:bg-danger-dark-weak`, etc. |

- Les échelles `primary-*` et `gray-*` sont redéfinies : `primary-600` = `#0c8289` et
  `primary-400` = `#3fb2b8`, qui sert d'accent en mode sombre (6,6:1 sur `#17201f`).
- Les gris sont les neutres de la charte.
- Rayons : `rounded-control` (6 px) pour les champs, boutons et cartes ; `rounded-badge` (4 px) ;
  `rounded-full` seulement pour les points d'état, les avatars et les boutons radio.

Dans les styles et les icônes, passez par `colors` du thème, jamais par un hex :

- `colors.inkMuted` pour une icône par défaut ;
- `colors.accent` pour une icône sélectionnée ou active ;
- `colors.onAccent` sur un fond accent ;
- `colors.placeholder` pour le texte indicatif des champs.

## Composants

- **`Button`** :
  - `primary` : accent plein, un seul par zone ;
  - `secondary` / `outline` : bordure `border` et texte ink ;
  - `ghost` : texte accent ;
  - `danger` : réservé aux confirmations.
- **`Badge`** :
  - `success` / `warning` / `error` : point de 6 px suivi du texte dans la couleur d'état ;
  - les autres variantes : badge neutre (canvas, ink-muted, 4 px).
- **`StatusText`** : statut en texte d'état précédé d'un point. Tons : `success`, `warning`,
  `danger`, `neutral`.
- **`Avatar`** : neutre, fond canvas, initiales en ink-muted, sans palette multicolore.
- **`Card`** : bordure de 1 px, sans ombre. Les ombres sont réservées aux menus flottants et aux
  modales.
- **`EmptyState`** : icône seule en ink-muted, sans pastille.

## Règles d'écran

- **Icônes** : `ink-muted`, posées seules (largeur fixe `w-6` pour l'alignement), sans tuile
  colorée.
- **Actions destructives ou secondaires** (Déconnexion, Supprimer, Retirer, Annuler) : bouton
  fantôme ou bordé en ink-muted. Le rouge n'apparaît que dans la boîte de confirmation.
- **Montants et compteurs** : classe `tabular-nums` (ou `style={tabularNums}`), en ink. Un montant
  négatif peut passer en `danger`.
- **Vote** :
  - boutons Pour / Contre / Abstention neutres (bordure et icône) ; le choix en cours passe en
    accent ;
  - barre de résultat : Pour en accent, Contre en `gray-600` (ink-muted), abstentions en
    `gray-200` (border) ;
  - les chiffres sont en ink.
- **Opérateurs Mobile Money** : seule exception à l'accent unique. Leur pastille de marque
  (`OperatorColors`) reste visible devant le nom, et la sélection est en accent.
- **Mode sombre** :
  - chaque classe de couleur a son équivalent `dark:` ;
  - le mode « auto » est résolu dans `app/_layout.tsx` (thème système), pour que les classes
    `dark:` et `useThemeStore` restent alignées.

## Contrastes vérifiés (WCAG)

| Paire | Rapport |
|---|---|
| Blanc sur accent `#0c8289` | 4,6:1 |
| Accent sombre `#3fb2b8` sur la surface sombre `#1c2524` | ≈ 6:1 |
| `ink-muted` `#5a6563` sur blanc | 6,1:1 |
| Texte indicatif clair `#6b7573` sur blanc | 4,8:1 |
| `gray-400` `#8b9492` sur la surface sombre | ≈ 5:1 |

Le texte indicatif utilise `#6b7573` plutôt que `ink-subtle` (`#8b9492`), qui ne fait que 3,1:1
sur blanc.
