# BRINEBOUND

Un jeu de tir à bulles en six plongées successives. Chaque récif est généré à nouveau à chaque partie. Entre deux récifs, choisis l’une des trois reliques proposées. Elles restent actives jusqu’à la fin de l’expédition.

## Jouer

Vise à la souris ou au doigt. Le pointillé suit le trajet réel, rebonds compris. Le cercle au bout du trait indique la case où la bulle se fixera. Relâche pour tirer. Relâche hors du plateau pour annuler.

| Action | Clavier |
| --- | --- |
| Viser | Flèches gauche et droite |
| Tirer | Espace ou Entrée |
| Échanger avec la réserve | X |
| Armer ou désarmer l’onde | C |
| Couper ou rétablir les bruitages | M |
| Aide | H |
| Pause, inventaire et nouvelle partie | Échap ou P |

- Assemble au moins trois symboles identiques pour les faire éclater. Vise les attaches pour faire chuter les grappes. Les éclats valent 10 points, les chutes 25. Les séries et les rebonds rapportent des bonus.
- Un tir sans éclat remplit la jauge de pression. Au maximum, le plafond descend d’un rang. Les courants le font aussi descendre au terme du compte à rebours. La partie se termine lorsqu’une bulle atteint la ligne orange.
- L’onde se charge avec les éclats et les chutes. Une fois armée, elle détruit les bulles autour du prochain point d’impact.
- À la Nacrière, dans l’Épave et face au Léviathan, libère toutes les perles dorées. Fais éclater une grappe à leur contact ou décroche-les du plafond.
- Les récifs terminés s’additionnent au fil des parties. Après 2 puis 6 récifs, la charge initiale passe à 5 puis à 12 unités. Après 13 récifs, la jauge de pression gagne une case.

## Installation

Site statique sans dépendance distante, compatible GitHub Pages à la racine d’une branche. Ouvrir `index.html` ou lancer `python3 -m http.server 8080` puis visiter `http://localhost:8080/`. Le stockage du navigateur conserve localement la partie après chaque tir résolu, les choix de relique, le palmarès et le réglage audio. Les données restent propres à cette origine et ce profil.

La simulation dans `tide.js` utilise une grille hexagonale, une intersection analytique du rayon avec les bulles et deux parcours de connexité. `scene.js` dessine le plateau et les interfaces Canvas. `dive.js` gère les contrôles, les effets sonores synthétisés et la sauvegarde. Les symboles restent lisibles sans distinction des couleurs et l’animation tient compte de la préférence de réduction du mouvement.

Police Space Grotesk distribuée selon la licence SIL OFL incluse dans `OFL.txt`. Décor sous-marin original réalisé pour le jeu avec une IA générative.
