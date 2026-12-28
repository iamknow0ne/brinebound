# BRINEBOUND

Un jeu de tir à bulles en quatorze récifs successifs, de la Lagune à l’Abysse. Chaque récif est généré à nouveau à chaque partie. Entre deux récifs, choisis une relique parmi trois tirées au sort dans une collection de vingt. Elles restent actives jusqu’à la fin de l’expédition.

## Jouer

Vise à la souris ou au doigt. Le pointillé suit le trajet réel, rebonds compris. Le cercle au bout du trait indique la case où la bulle se fixera. Relâche pour tirer. Relâche hors du plateau pour annuler.

| Action | Clavier |
| --- | --- |
| Viser | Flèches gauche et droite |
| Viser avec précision | Maj + flèches |
| Tirer | Espace ou Entrée |
| Échanger avec la réserve | X |
| Armer ou désarmer l’onde | C |
| Couper ou rétablir les bruitages | M |
| Aide | H |
| Pause, inventaire et nouvelle partie | Échap ou P |

- Assemble au moins trois symboles identiques pour les faire éclater. Vise les attaches pour faire chuter les grappes. Les éclats valent 10 points, les chutes 25. Les séries et les rebonds rapportent des bonus.
- Un tir sans éclat remplit la jauge de pression. Au maximum, le plafond descend d’un rang. Les courants le font aussi descendre au terme du compte à rebours. La partie se termine lorsqu’une bulle atteint la ligne orange.
- L’onde se charge avec les éclats et les chutes. Une fois armée, elle détruit les bulles autour du prochain point d’impact.
- Le ressac recharge l’onde une fois par récif quand il ne reste que huit bulles ou moins et que l’onde est incomplète.
- Lis l’objectif avant de tirer. Pour libérer les perles dorées, fais éclater une grappe à leur contact ou décroche-les du plafond. Dans la Banquise et la Nuit polaire, élimine tout le givre. Aux Cloches et dans le Sillage, atteins le nombre de chutes indiqué. Vider le récif valide aussi tous ces objectifs.
- Les récifs terminés s’additionnent au fil des parties. Après 2 puis 6 récifs, la charge initiale passe à 5 puis à 12 unités. Après 13 récifs, la jauge de pression gagne une case.

## Phénomènes

| Bulle spéciale | Effet |
| --- | --- |
| Mine | L’explosion touche les bulles voisines et peut déclencher d’autres mines. |
| Prisme | Ce joker relie des bulles du symbole tiré. |
| Jet | Son explosion frappe le rang entier. |
| Givre | Un éclat adjacent le fait fondre. Le givre absorbe la première frappe directe et laisse la bulle intacte. La relique Thermes permet de traverser cette armure. |

Cherche les attaches étroites. Un tir en rebond sous une arche peut dégager un pan entier du récif. Les jets placés au sommet permettent de déclencher de grandes chutes. Une mine ou un jet qui tombe sans éclater perd son pouvoir.

## Installation

Site statique sans dépendance distante, compatible GitHub Pages à la racine d’une branche. Ouvrir `index.html` ou lancer `python3 -m http.server 8080` puis visiter `http://localhost:8080/`. Le stockage du navigateur conserve localement la partie après chaque tir résolu, les choix de relique, le palmarès et le réglage audio. Les données restent propres à cette origine et ce profil.

La simulation dans `tide.js` utilise une grille hexagonale, une intersection analytique du rayon avec les bulles et deux parcours de connexité. `scene.js` dessine le plateau et les interfaces Canvas. `dive.js` gère les contrôles, les effets sonores synthétisés et la sauvegarde. Les symboles restent lisibles sans distinction des couleurs et l’animation tient compte de la préférence de réduction du mouvement.

Pour vérifier la génération des récifs, les réactions en chaîne, les objectifs et la reprise d’une ancienne partie, lance `node tests/tide.cjs` depuis la racine du dépôt.

Police Space Grotesk distribuée selon la licence SIL OFL incluse dans `OFL.txt`. Décor sous-marin original réalisé pour le jeu avec une IA générative.
