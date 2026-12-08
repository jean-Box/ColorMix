# ColorMix
Jeux de melange de couleur pour l'enfant


## Prompt

```
Prompt – Développement d'un jeu de mélange de couleurs

Agis comme un développeur Front-End senior et un game designer spécialisé dans les jeux éducatifs HTML5.

Je souhaite développer un jeu interactif de mélange de couleurs, entièrement réalisé en HTML5, CSS3 et JavaScript vanilla, sans framework ni dépendance externe.

    Concept du jeu

Le principe est simple :

    Une couleur cible est affichée au centre de l'écran.
    Autour de cette couleur, le joueur dispose de plusieurs couleurs de base.
    Le joueur doit sélectionner les couleurs nécessaires pour reproduire exactement la couleur cible.
    Chaque sélection ajoute une couleur au mélange.
    Le résultat du mélange est affiché en temps réel.
    Le joueur peut valider sa proposition ou réinitialiser son mélange.

L'objectif est de retrouver la bonne combinaison de couleurs avec le moins de tentatives possible.

    Interface utilisateur

Créer une interface moderne, colorée, intuitive et responsive.

Zone centrale

    Afficher la couleur cible dans un grand cercle ou un carré.
    Afficher son nom ou un identifiant (masqué dans certains modes).
    Afficher à côté ou en dessous le résultat actuel du mélange.
    Ajouter une animation lors de la modification de la couleur.

Zone de sélection

    Disposer les couleurs disponibles autour de la couleur cible.
    Chaque couleur est représentée par un bouton circulaire.
    Au clic, la couleur est ajoutée au mélange.
    Afficher les couleurs sélectionnées sous forme de pastilles.
    Permettre de retirer une couleur sélectionnée.

Informations de jeu

    Niveau actuel.
    Nombre de combinaisons utilisées.
    Nombre de couleurs sélectionnées.
    Score.
    Boutons Valider, Réinitialiser et Niveau suivant.

    Système de mélange des couleurs

Implémenter un véritable système de mélange des couleurs.

Distinguer deux modèles :

Mode peinture (soustractif CMJ/RVB simulé)

    Rouge + Jaune = Orange.
    Jaune + Bleu = Vert.
    Bleu + Rouge = Violet.
    Rouge + Jaune + Bleu = Marron (selon les proportions).

Mode lumière (additif RGB)

    Rouge + Vert = Jaune.
    Rouge + Bleu = Magenta.
    Vert + Bleu = Cyan.
    Rouge + Vert + Bleu = Blanc.

Le mode peinture sera le mode principal du jeu.

Le mélange doit prendre en compte les proportions des couleurs sélectionnées et calculer un résultat RGB/HEX.

Ne pas utiliser une simple liste de correspondances prédéfinies : développer un algorithme de mélange pondéré permettant de produire de nombreuses couleurs intermédiaires.

Prévoir une architecture permettant de modifier facilement le modèle de mélange.

    Progression et niveaux de difficulté

Créer plusieurs niveaux de difficulté.

Niveau 1 – Découverte

    3 couleurs primaires : rouge, jaune et bleu.
    Reproduire des couleurs secondaires simples.
    Nombre de couleurs à sélectionner limité à 2.
    Aide visuelle activée.

Niveau 2 – Intermédiaire

    Ajouter des couleurs secondaires : orange, vert et violet.
    Couleurs cibles plus complexes.
    Combinaisons de 2 à 3 couleurs.
    Aide visuelle désactivée.

Niveau 3 – Expert

    Couleurs cibles complexes.
    Combinaisons de 3 à 4 couleurs.
    Objectif : trouver la bonne proportion.
    Nombre d'essais limité.

Niveau 4 – Maître coloriste

    Mélanges complexes de 5 ou 6 couleurs.
    Couleurs proches et difficiles à différencier.
    Nombre de combinaisons limité.
    Aucun indice.
    Bonus pour les mélanges particulièrement précis.

    Modes de jeu

Prévoir plusieurs modes :

Mode Libre

    Le joueur mélange librement les couleurs.
    Aucune limite de temps ou de combinaison.
    Permet d'expérimenter.

Mode Défi

    Reproduire une couleur cible.
    Un nombre maximum de combinaisons est autorisé.
    Chaque combinaison incorrecte fait perdre un essai.

Mode Chrono

    Reproduire un maximum de couleurs dans un temps donné.
    Bonus de rapidité.

Mode Minimaliste

    Trouver la couleur cible avec le minimum de couleurs sélectionnées.
    Chaque couleur supplémentaire réduit le score.

    Système de score

Calculer le score selon :

    La précision de la couleur obtenue.
    Le nombre de couleurs utilisées.
    Le nombre de tentatives.
    Le temps écoulé.
    Le niveau de difficulté.

Afficher un résultat à la fin de chaque niveau :

    Score obtenu.
    Nombre de couleurs utilisées.
    Écart entre la couleur cible et la couleur obtenue.
    Étoiles (1 à 3) selon la performance.

    Design graphique

Créer une direction artistique moderne et ludique :

    Interface colorée et épurée.
    Fond clair.
    Boutons arrondis.
    Couleurs vives.
    Animations fluides.
    Transitions lors des mélanges.
    Effets visuels lors de la réussite.
    Confettis lors de la validation d'un niveau.
    Typographie lisible et adaptée à un public familial.

Le jeu doit être utilisable sur ordinateur, tablette et smartphone.

    Architecture technique

Utiliser exclusivement :

    HTML5 pour la structure.
    CSS3 pour le design et les animations.
    JavaScript ES6+ pour la logique.

Contraintes :

    Aucun framework.
    Aucun serveur nécessaire.
    Fonctionnement entièrement local dans le navigateur.
    Code organisé et commenté.
    Séparation HTML / CSS / JavaScript.
    Utilisation de localStorage pour sauvegarder la progression et les meilleurs scores.

Prévoir une architecture modulaire avec :

    ColorEngine : calcul du mélange des couleurs.
    GameEngine : gestion des règles et des niveaux.
    ScoreManager : calcul des scores.
    UIManager : gestion de l'interface.

    Écran d'accueil

Créer un écran d'accueil avec :

    Titre : « Color Mix – Le défi des couleurs »
    Bouton Jouer.
    Bouton Mode libre.
    Bouton Progression.
    Présentation rapide des règles.

    Résultat attendu

Génère un jeu complet et fonctionnel, pas une simple maquette graphique.

Fournis les fichiers :

    index.html
    style.css
    script.js

Le jeu doit pouvoir être lancé simplement en ouvrant index.html dans un navigateur.

Assure-toi que toutes les interactions fonctionnent, que les calculs de couleurs sont cohérents et que les niveaux sont réellement jouables.

Commence par développer une première version complète et jouable, avec au minimum 20 défis répartis sur les différents niveaux.
```
