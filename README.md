# Atlas

Journal de géopolitique : chaque jour jusqu'à trois articles approfondis (5 à 15 minutes), sourcés et vérifiés automatiquement ; des fiches « Comprendre » (institutions, notions, territoires contestés) ; les guerres en cours et les élections à suivre ; un glossaire. La carte, les fiches pays et le comparateur ont été retirés en décembre 2026. Tout est gratuit (Cloudflare Workers, D1, Workers AI, Gemini en offre gratuite).

## Mettre en ligne

Double-cliquer sur **« Mettre en ligne Atlas.bat »** (il faut Node.js). Le programme :
1. connecte Cloudflare (bouton « Autoriser ») ;
2. crée la base D1 et ses tables ;
3. demande une **nouvelle clé Gemini, dans un projet Google différent de celui d'Agora** ;
4. demande un mot de passe d'administration (gardé dans `cle-admin.txt`, jamais envoyé sur GitHub) ;
5. publie le site, enregistre les secrets et lance un premier dossier.

On peut le relancer sans risque pour republier après une modification.

## Le dossier du jour

Chaque matin entre 5 h et 8 h (heure de Paris), le Worker avance d'une étape toutes les 15 minutes :

1. **Collecte** des flux RSS de la liste C (France 24, RFI, franceinfo, Le Monde, Le Figaro, Courrier international).
2. **Choix** du sujet par Gemini : couvert par au moins deux médias en 48 h, différent des trois derniers dossiers.
3. **Lecture** du texte intégral des articles (payants ou illisibles : écartés ; moins de deux médias lisibles = abandon).
4. **Rédaction** par Gemini, uniquement à partir de ces textes, avec des « affirmations » qui citent un extrait mot pour mot.
5. **Filtre programmé** : chaque extrait doit figurer dans la source, chaque nombre et chaque citation doit être rattaché à une affirmation, pas de lien, pas de ligne de front.
6. **Vérification** par une autre IA (Llama 3.3 sur Workers AI). Guerres et élections : aucune réserve tolérée.
7. Une seule **correction** possible, sinon le dossier est rejeté et celui de la veille reste à la une.

Les cartes des dossiers automatiques ne placent que des lieux du catalogue Natural Earth : l'IA ne fournit jamais de coordonnées. Notification sur le téléphone à la fin (depuis `/admin`, bouton « Recevoir les notifications »).

## Actus, guerres, élections

- Après le dossier, le circuit choisit jusqu'à 10 sujets couverts par deux médias et publie jusqu'à **8 actus courtes** (2 à 3 minutes), vérifiées de la même façon. Sur les cartes, les points rétrécissent avec l'âge : 14 jours pour une actu, 10 jours pour un grand dossier.
- **Guerres** (`src/contenu/conflits.js`) et **élections** (`src/contenu/elections.js`) : fiches de fond datées et sourcées. Chaque actu rattachée à une guerre ou une élection s'affiche en tête de sa fiche ; une guerre ou une élection nouvelle apparaît sur la carte même sans fiche. Le statut des élections suit leur date.
- **Chiffre du jour** : tiré du dossier ou d'une actu du jour (vérifié mot pour mot dans la source), sinon la Banque mondiale avec son année.

## Administration

`/admin` : génération du jour et son journal, raisons des rejets, rapport de vérification, dépublier ou republier, signalements des lecteurs, relancer la génération.

## Développement

```
npx wrangler d1 execute atlas --local -c .wrangler-local.toml --file schema.sql
npx wrangler dev -c .wrangler-local.toml   # copie de wrangler.toml sans le bloc [ai], qui exige une connexion
node outils/test-filtre.mjs                 # vérifie le filtre programmé
python3 outils/construire-donnees.py        # reconstruit public/data (Natural Earth, Banque mondiale)
```

## Écarts au cahier des charges (validés)

- §9.5 et §10.5 : publication **automatique avec garde-fous** (au lieu d'une validation manuelle), mention « Préparé et vérifié automatiquement par IA », dépublication en un clic.
- §4.3 : encadré « Pour l'oral de Sciences Po » à partir du niveau 15 min.
- Couche énergie : la production d'énergie de la Banque mondiale est archivée ; la carte montre la **consommation d'énergie primaire par habitant** (AIE via la Banque mondiale).
- 11 fiches détaillées de territoires contestés ; Kouriles et Transnistrie gardent une fiche courte (pas de source de la liste blanche trouvée).

## Plus tard (V2)

- Format « fil d'actu » quotidien court à côté du dossier approfondi.
- Éditeur de dossiers dans l'admin.
- Retouches de l'identité visuelle.
- Fiches pays : relief, climat, langues.

## Crédits

Natural Earth (domaine public), Banque mondiale (CC BY 4.0), MapLibre GL JS (BSD), drapeaux flag-icons (MIT), polices Newsreader et IBM Plex Sans (OFL), glyphes Protomaps (OFL).

## Le serveur (articles du matin)

Le site reste sur Cloudflare, mais les articles du matin peuvent être préparés sur un serveur Linux (aucune limite de calcul, une quinzaine de flux, jusqu'à 12 sources lues par sujet, une étape de croisement des sources avant la rédaction). « Mettre en ligne Atlas » affiche à la fin la ligne à coller sur le serveur ; elle installe `serveur/matin.mjs` et le lance chaque matin à 6 h 30. Le serveur envoie les articles au site par `/api/serveur/*`, protégé par la clé `SERVEUR_CLE` (fichier `cle-serveur.txt`, jamais sur GitHub). La relecture reste faite par l'IA de Cloudflare. Si le serveur n'a rien fait à 8 h, le circuit Cloudflare prend le relais.
