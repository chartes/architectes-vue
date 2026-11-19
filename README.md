# architectes-vue

Front-end Vue 3 / Vite du **Répertoire des architectes diocésains du XIX<sup>e</sup> siècle**
(École nationale des chartes, direction Jean-Michel Leniaud).

Il reprend les fonctionnalités de l'édition d'origine publiée sous ELEC/diple
(<http://elec.enc.sorbonne.fr/architectes/>) en les servant depuis l'API de lecture
`architectes-app`.

## Dépendances

- Node 20 ou plus (développé avec Node 22) et **yarn 1** (`yarn -v` → 1.22), comme dots-vue.
- L'API `architectes-app` en marche. En local :

```bash
cd ../architectes-app
SERVER_ENV_CONFIG=local ./venv3.12/bin/python -m uvicorn flask_app:app --host 127.0.0.1 --port 5000
```

## Installation et lancement

```bash
yarn install
```

Les commandes prennent l'option `--config`, avec les mêmes noms d'environnement et la même valeur
par défaut que `manage.py` dans `architectes-app` :

```bash
yarn serve    --config local     # serveur de développement sur l'API locale
yarn build    --config prod      # compilation vers dist/
yarn preview  --config prod      # relecture de dist/
yarn settings --config local     # affiche la configuration lue, et la valide
```

Sans `--config`, c'est `dev` qui s'applique — le défaut de `manage.py`. Tout argument supplémentaire
part à Vite : `yarn serve --config local --port 5180`.

```
$ yarn settings --config local
⚡ Loading application with config : local (mode Vite « development », fichier .env.development)
   VITE_APP_API_URL           http://127.0.0.1:5000/api
   VITE_APP_APP_ROOT_URL      /
   …
✅ Configuration valide.
```

La commande d'inspection s'appelle `settings` et non `config`, parce que `yarn config` est une
commande de yarn qui masquerait la nôtre.

## Configuration

Un fichier par environnement, à la manière de **dots-vue** et **encpos-vue** : `vite.config.js` lit
le fichier du mode courant avec `loadEnv`, puis **valide son contenu** contre le schéma zod de
`src/schema.js`. Une clé absente ou mal formée arrête la compilation avec un message lisible plutôt
que de laisser l'application démarrer sur une URL vide :

```
Erreurs dans le fichier .env.production :

 ✖ URL invalide
  → at VITE_APP_API_URL
 ✖ Invalid input: expected number, received NaN
  → at VITE_APP_PAGE_SIZE
```

Vite ne raisonne pas en configurations mais en **modes**, et il refuse `local` comme nom de mode :
ce nom lui est réservé pour le suffixe `.local` de ses fichiers d'environnement. `manage.mjs` fait
donc la traduction, et annonce à chaque lancement le fichier qu'il a retenu.

| `--config` | mode Vite | fichier | API visée |
| --- | --- | --- | --- |
| `local` | `development` | `.env.development` | `http://127.0.0.1:5000/api` |
| `dev` *(défaut)* | `dev` | `.env.dev` | `https://dev.chartes.psl.eu/architectes-db/api` |
| `staging` | `staging` | `.env.staging` | `https://staging.chartes.psl.eu/architectes-db/api` |
| `prod` | `production` | `.env.production` | `https://elec.chartes.psl.eu/architectes-db/api` |

| Clé | Rôle |
| --- | --- |
| `VITE_APP_APP_ROOT_URL` | point de montage ; sert de `base` à Vite et d'historique au routeur. `/architectes` en ligne, `/` en local |
| `VITE_APP_API_URL` | racine de l'API de lecture (`…/api`) |
| `VITE_APP_API_DOCS` | documentation OpenAPI, liée dans l'en-tête et le pied de page (facultatif) |
| `VITE_APP_PAGE_SIZE` | taille de page des index (l'API accepte de 1 à 1000) |
| `VITE_APP_FEATURE_FULLTEXT` | `true` pour interroger `/search` (recherche plein texte). À laisser à `false` si l'index Elasticsearch de l'API n'est pas construit : `/search/status` le dit |
| `VITE_APP_TITLE`, `VITE_APP_BYLINE` | titre et direction scientifique, pour ne pas les coder en dur |
| `VITE_APP_ENC_URL`, `VITE_APP_ELEC_URL` | liens institutionnels du fil d'Ariane et du pied de page |

Le schéma est `strictObject` : une clé inconnue est signalée elle aussi, ce qui évite les fautes de
frappe silencieuses dans un `.env`.

## Structure

```
manage.mjs      le pilote : --config <nom> → mode Vite, sur le modèle de manage.py
src/
  api/          client axios unique + un module par ressource de l'API
  assets/css/   feuille de style unique, qui reprend la mise en page de l'édition d'origine
  components/
    index/      barre de lettres, pagination
    notice/     corps de notice, renvois, ligne d'édifice
    search/     tableau de notices, facettes, rebonds, marque de qualité
    ui/         en-tête, titre composé, monogramme R·A·D, marque, fil d'Ariane, pied de page, messages d'état
  favicon.js    le signe de l'onglet, reconstruit d'après `--marque`
  composables/  état des index (URL + session), préparation du HTML des notices, formatage
  router/       les routes, calquées sur celles du site d'origine
  store/        Vuex : configuration, chiffres de l'accueil, mémoire des index
  views/        une vue par page du site
  schema.js     validation du .env, lue par vite.config.js
```

L'organisation suit celle de **dil-vue** (`views/`, `components/`, `router/`, `store/`, client
axios), jusqu'à la répartition de sa vue de liste : facettes à gauche, tableau au centre. Elle s'en
écarte sur un point : pas de Vuetify ni de Bulma. La mise en page à reproduire est celle d'une
édition savante, et une feuille de style de 450 lignes la rend plus fidèlement qu'un cadre de
composants qu'il faudrait ensuite neutraliser.

Il n'y a **pas de colonne de sommaire**. Chaque entrée de l'ancien sommaire a trouvé sa place dans
la page : l'index des architectes *est* le tableau du répertoire, l'index de personnes en est la
facette « qualité », les index des édifices et des lieux sont appelés par un lien depuis les
facettes qui les doublent, et la présentation comme la bibliographie sont au pied de page.

## Les URL du site d'origine continuent de répondre

Monté sous `/architectes`, le routeur répond aux mêmes adresses que l'édition ELEC, y compris les
notices désignées par leur **identifiant historique** — les liens et les citations publiés depuis la
mise en ligne restent valides.

| Site d'origine | Cette application | Vue |
| --- | --- | --- |
| `/architectes/` | `/` | **Répertoire** : le tableau des notices, à parcourir ou à chercher |
| `/architectes/architectes` | `/architectes` → `/` | l'index des architectes *est* ce tableau |
| `/architectes/personnes` | `/personnes` → `/?type=person` | l'index de personnes en est la facette « qualité » |
| `/architectes/recherche?q=…` | `/recherche?q=…` → `/?q=…` | la recherche est ce même tableau, classé par pertinence |
| `/architectes/batiments` | `/batiments` | Index des édifices |
| `/architectes/lieux` | `/lieux` | Index de lieux (masqué dans l'édition d'origine) |
| `/architectes/biblio` | `/biblio` | Bibliographie |
| — | `/presentation` | Présentation, avec les chiffres du répertoire |
| `/architectes/1` | `/1` | Notice d'ABADIE Paul (identifiant historique) |
| — | `/architecte/2` | la même notice par identifiant de la base |

Les trois adresses redirigées gardent leurs paramètres : `/recherche?q=lassus` arrive sur
`/?q=lassus`. La racine a changé de contenu — elle servait la présentation, elle sert maintenant
le répertoire lui-même, la présentation ayant son propre chemin.

Les renvois d'une notice à l'autre arrivent dans le HTML sous deux formes — `href="/architects/575"`
avec `data-architect-id`, réécrite par l'API, et `href="432"` brute du fichier source. Les deux sont
transformées en navigation interne par `src/composables/useNoticeHtml.js` ; le terme de recherche
voyage avec le lien et reste souligné dans la notice, comme le faisait le `?q=` d'origine.

## Fonctionnalités

- **Répertoire** (`/`) : le tableau des notices, qui est à la fois l'index et la recherche. Sans
  terme cherché il se parcourt dans l'ordre alphabétique, par initiale et par facette ; avec un
  terme il se classe par pertinence et porte les extraits surlignés. Les 513 architectes en sont la
  vue par défaut, les 355 personnes citées s'y ajoutent par la facette « qualité ».
- **Index des édifices** : tableau triable sur les quatre colonnes de l'édition d'origine (commune,
  type, nom, nombre d'architectes), listes déroulantes des communes et des types alimentées par
  l'API, recherche libre, pagination. **Index de lieux** sur le même principe.
- **Notice** : état civil, corps du texte avec ses citations en bloc, édifices, bibliographie, et
  les renvois « Voir aussi », « Autres architectes concernés », personnes et lieux cités.
- L'état d'un index (lettre, filtres, tri, page) tient dans l'URL — un index filtré se copie et se
  partage — et dans la session, pour qu'un retour depuis une notice le retrouve tel quel.
- Mise en page imprimable : la navigation et les barres d'outils disparaissent à l'impression.

## Le répertoire : index et recherche en un seul tableau

Le répertoire a pour objet les architectes. La page distingue donc nettement ce qui est un résultat
de ce qui est un chemin vers autre chose.

| Rôle | Rendu | Composant |
|---|---|---|
| Résultats | tableau des notices, triable par nom ou par pertinence, avec les communes puis la citation en italique | `search/ResultTable.vue` |
| Parcours | barre d'initiales avec effectifs, en tête du tableau | `index/LetterBar.vue` |
| Facettes | qualité, commune et édifices, avec effectifs ; un clic pose le filtre, un second le retire ; filtres actifs en étiquettes retirables | `search/SearchFacets.vue` |

Le tableau ne saute plus au tri, et deux choses s'y opposaient. La flèche de tri était rendue
seulement sur la colonne active : la faire paraître et disparaître changeait la largeur de
l'en-tête. Elle est désormais toujours là, simplement masquée par `visibility` hors tri, de sorte
que la place reste prise ; `aria-sort` porte l'information pour qui n'en voit pas. Et la largeur
des colonnes était laissée au contenu : `table-layout: fixed` la tient au gabarit, sans quoi un
tri qui change les lignes affichées redistribue les colonnes.

« Chargement… » n'est plus annoncé quand il y a déjà quelque chose à l'écran — y insérer une ligne
ferait sauter la liste pour une attente de quelques dizaines de millisecondes ; le message est
réservé à l'écran encore vide. L'attente se lit sinon sur le **bouton de recherche**, qui passe à
« En cours » et dont le fond se met à balayer — mais **seulement passé 500 ms**, et **300 ms au
moins une fois paru**. Deux seuils, parce qu'il y a deux défauts opposés à éviter : en deçà d'une
demi-seconde une réponse est perçue comme immédiate, et l'indicateur n'y serait qu'un clignotement ;
sans le plancher, une réponse arrivée à 520 ms le ferait paraître et disparaître dans le même
souffle, ce qui est le clignotement qu'on voulait éviter. L'index répondant en quelques dizaines de
millisecondes, l'indicateur ne se montrera presque jamais — c'est ce qu'on veut : il est fait pour
le jour où le serveur traîne, pas pour l'usage ordinaire.

Une largeur minimale tient les deux libellés du bouton, et `prefers-reduced-motion` remplace
l'animation par un simple estompement. Le bouton n'est pas désactivé : l'estomper reviendrait à le
faire disparaître à l'œil au moment précis où il dit quelque chose. `aria-busy` reste porté par
l'état réel, sans délai.

Tous les champs de saisie du site ont un plancher de **16 px** (`font-size: max(16px, 1em)`) : en
deçà, iOS agrandit la page dès qu'un champ prend le focus, et l'on en ressort décadré. Les barres
d'outils posent en conséquence une hauteur commune pour leurs champs et leurs boutons — le plancher
avait grandi les uns sans grandir les autres. La croix d'effacement en est exceptée : elle
appartient au champ et non à la barre, et la hauteur commune en ferait une ellipse.

Le champ de recherche porte son intitulé en texte d'invite, et sa croix d'effacement en pastille
au bord droit, comme les autres sites de l'équipe. La croix ne disparaît pas d'un coup lorsqu'il
n'y a plus rien à effacer : elle se retire en s'amenuisant et revient de même. C'est pourquoi le
bouton reste dans la page au lieu d'être conditionné par un `v-if` — on n'anime pas ce qui n'existe
pas —, avec `tabindex="-1"` et `aria-hidden` tant qu'il est inutile, et `prefers-reduced-motion`
pour qui ne veut pas d'animation.

La colonne de filtres s'ouvre sur un en-tête **Filtres** qui reprend celui du tableau — même ton,
même fond, même filet, même retrait de 0,6 rem que `table.index th`, même position collante —, de
sorte que les deux colonnes partent de la même ligne et la gardent au défilement. Toute la colonne
s'aplombe sur ce même retrait : titres de groupes, valeurs, encadré des filtres actifs.

Les liens qui quittent la liste pour un index — « Index » en tête des facettes Commune et Édifices,
« Parcourir l'index complet » au bas d'un rebond — sont des **boutons** (`.bouton`), sans flèche ni
soulignement : la forme dit le saut. Deux déclarations de couleur leur sont nécessaires, `a:visited`
l'emportant sinon en spécificité sur la classe.

La facette **Qualité** ne se comporte pas comme les deux autres, parce que les architectes sont le
répertoire lui-même : leur ligne dénombre et affiche la coche, mais elle n'est pas un bouton — rien
n'y est cliquable, et elle ne produit pas d'étiquette. Seules les personnes citées s'ajoutent, se
retirent, et donnent une étiquette qui ne nomme que ce qu'elle ajoute.

Dans les trois groupes, la coche ouvre la ligne et aucune place ne lui est réservée quand elle n'y
est pas : une valeur retenue se décale donc vers la droite. Dans la qualité, la marque suit la
coche, à la même approche que dans le tableau.
| Rebonds | édifices, lieux et personnes citées qui répondent aussi, dépliables, chacun renvoyant à son index | `search/SearchPivots.vue` |
| Qualité | le A-compas en pastille devant les architectes ; rien devant les personnes citées | `search/EntityMark.vue` |

Le nom est posé en retrait pendant : la marque occupe le retrait, de sorte qu'un nom trop long
revienne à la ligne sous son propre début et non sous la pastille, et « n édifices » reprend le
même retrait. Le rembourrage de la cellule s'ajoute à ce retrait et le sélecteur nomme la cellule
du tableau — `table.index td.recherche__nom` —, faute de quoi `table.index td` l'emporterait et la
pastille sortirait du tableau par la gauche au lieu de s'aligner sur « NOM ».

Les noms ne sont pas soulignés : dans une colonne qui n'en contient que, le filet permanent fait
une trame de traits. Il ne paraît qu'au survol.

Les architectes ont une notice et leur nom y mène ; les personnes citées n'en ont pas, leur nom
reste donc du texte et leur seconde colonne nomme les architectes qui les citent — le seul chemin
par lequel elles sont connues.

La marque de qualité le dit d'un trait : **le A-compas dans une pastille ronde**, le même signe que
le favicon. Seuls les architectes la portent : une personne citée reçoit un retrait vide, de sorte
que la marque soit un signal positif et non l'un de deux glyphes concurrents.

Deux facettes doublent un index et gardent un lien vers lui : **Commune** vers l'index de lieux,
**Édifices** vers l'index des édifices. C'est ce qui a permis de supprimer le sommaire de gauche.

### Les portées de facettes

Chaque facette ignore la restriction qu'elle sert elle-même à poser, sinon un clic ferait
disparaître les autres valeurs. L'API s'en charge par un `post_filter` :

- `facets.entity_type` ignore le filtre de type : il alimente la facette « qualité » et les
  effectifs des rebonds, qui restent connus alors que le tableau ne montre que des architectes ;
- `facets.initial` ignore l'initiale choisie : la barre de lettres garde toutes ses lettres ;
- `facets.town` et `facets.building_type` suivent les notices retenues, puisqu'ils les filtrent.
  `facets_truncated` évite d'écrire « voir les 30 valeurs » quand trente est le plafond de l'API.

### Ce que le tableau sait chercher

Une seule source, l'index plein texte : il cherche aussi une sous-chaîne dans les noms
(`title.infix`), ce que seuls les index SQL faisaient avant. La page n'additionne donc plus
plusieurs blocs de provenances différentes.

La syntaxe acceptée est celle de `simple_query_string` : expression entre guillemets pour exiger
des mots contigus, `+mot` obligatoire, `-mot` exclu, fragment de nom suffisant.

Le filet qui séparait les communes de la citation a été retiré : dans un tableau déjà réglé de
filets, un de plus ne séparait plus rien. **La citation est en italique**, et cela suffit à la
détacher.

**L'effectif ouvre la ligne des communes**, dont il est le dénombrement : « 14 édifices : Ars ;
Bois ; Charente-Inférieure… ». Il n'a plus de ligne à lui dans la colonne des noms, qui ne porte
plus que le nom. Il ne concerne que les architectes : une personne citée n'a pas d'édifices, et sa
qualité se lit déjà à l'absence de marque et à son nom qui ne mène nulle part.

L'espace entre les communes et la citation est celui des paragraphes de l'article, dont seul le
dernier est dispensé de marge basse (`.article p:last-child`) — une règle qui vaut aussi pour le
corps des notices, où le dernier paragraphe n'a pas à creuser le bas de sa boîte.

L'extrait est une citation, et un **guillemet ouvrant** le dit, comme dans les résultats de DIL :
un `::before` absolu, dans la marge que lui ménage le retrait, de sorte que le texte garde son
propre alignement, et le bas du chevron se pose sur la ligne de base de la première ligne — une
valeur déduite des métriques de la fonte, non réglée à l'œil. Le signe est le chevron français dans
la linéale de la page — la double
apostrophe anglaise de Jost se lit comme deux barres plutôt que comme un guillemet, et aller
chercher celle d'une Georgia ferait venir une serif pour un seul caractère. Les rebonds, eux, n'en portent pas — leurs extraits sont des bribes dans une
liste, non des citations détachées.

Le nom n'est pas surligné en extrait : il est déjà la première colonne. Une correspondance qui ne
porte que sur le nom se lit donc dans cette colonne, et la ligne n'a pas d'extrait — répéter le nom
à droite ne faisait que la doubler.

### État et dégradation

L'état complet — requête, qualité, initiale, filtres, tri, page, rebond déplié — passe par
`useIndexState` et tient dans l'URL : une recherche filtrée, triée, rebond ouvert, se copie et se
partage. Attention, `q` doit faire partie des clés de `useIndexState` : ce composable réécrit
l'URL à partir de ses seules clés, et une requête laissée dehors serait effacée au premier clic sur
une facette.

Le répertoire dépendant de l'index plein texte, `VITE_APP_FEATURE_FULLTEXT=false` le désactive et
la page le dit en renvoyant vers les index des édifices et des lieux, qui sont servis par SQL. Si
l'index n'est pas construit ou si l'instance est arrêtée, l'API répond 503 sur cette seule route.

Les paramètres répétés (`type=architect&type=person`) exigent `paramsSerializer: { indexes: null }`
sur l'instance axios : par défaut axios écrirait `type[]=…`, que FastAPI ne lit pas.

## Le monogramme R·A·D

Les initiales du **R**épertoire des **A**rchitectes **D**iocésains, dessinées comme une planche de
dessinateur. Chaque lettre tient en deux couches, toutes deux blanches sur le fond sombre du
bandeau : elles ne se distinguent que par le poids.

| Couche | Rendu | Rôle |
|---|---|---|
| **masse** | aplat | la lettre, entière ; tout y est rectiligne sauf les panses du R et du D, qui sont des demi-cercles |
| **construction** | trait de 0,8 | les arêtes de la lettre **prolongées** au-delà d'elle, plus les lignes d'assise |

Rien n'est inventé dans la couche de construction : chaque ligne y est le prolongement exact d'un
bord de la masse, calculé sur la droite qui le porte et non approché à l'œil. Les quatre obliques
du **A** sont donc les quatre bords de ses jambes, et elles s'arrêtent à y=5 : les deux bords
extérieurs se couperaient à y=1,6, et un croisement au-dessus de la lettre n'est pas voulu.

Métriques communes, sur un carré de 72 : hauteur de capitale de y=12 à y=60, et **une seule
épaisseur, 8**, dans une lettre comme d'une lettre à l'autre. Elle se mesure perpendiculairement au
trait, ce qui a trois conséquences :

- une oblique est plus large en projection horizontale qu'un fût — 8 × longueur / hauteur, soit
  8,67 pour les jambes du **A** et 9,29 pour celle du **R** ;
- les panses sont des demi-cercles et non des demi-ellipses : c'est la seule courbe dont
  l'épaisseur reste constante, le contre-poinçon étant le même cercle de rayon r − 8. Celle du
  **R** a 13 de rayon, celle du **D** 24 ;
- la jambe du **R** se déduit de la panse : son bord extérieur part du bas de l'arrondi et son coin
  droit tombe à l'aplomb exact du bord externe de celui-ci, x=50, sans le dépasser.

Deux réglages tiennent le dessin :

- **l'aplat plutôt que le trait.** Une lettre tracée au trait gras à bouts ronds a la facture d'une
  icône ; la masse, celle d'un plan. Les essais en lettres volontairement incomplètes demandaient ce
  trait gras pour tenir, et ont été abandonnés avec lui. Les panses ont en revanche gardé leurs
  courbes : facettées, elles tiraient le **D** vers la boîte ;
- **le dépassement court.** Des lignes de construction menées jusqu'au bord du cadre se rejoignent
  d'une lettre à l'autre et font un bloc rayé derrière le monogramme ; elles s'arrêtent donc
  quelques unités après la lettre.

### Le titre est la marque

Le bandeau ne porte plus de bloc de logo : le titre **est** le logotype. « Répertoire des
Architectes Diocésains » s'écrit en Bodoni Moda, et ses trois initiales sont les lettres dessinées,
posées dans le texte à la hauteur de capitale (`ui/SiteTitle.vue`).

L'alignement ne doit rien à l'œil, il tient à deux mesures :

- la capitale de Bodoni Moda fait **0,75 em** — 1500 unités sur 2000, lues dans la fonte ;
- la boîte de la lettre fait **64 unités pour 48** de hauteur de capitale, et sa ligne de pied est
  à 8 unités du bas.

D'où une initiale haute d'**1 em** et un `vertical-align` de **−0,125 em**. Changer de police
d'affichage demande de reprendre ces deux valeurs, et elles seules.

Le cadrage de chaque lettre (`lettre.titre.viewBox`) la serre à six unités près, ce qui rogne au
passage le dépassement des arêtes : dans le titre il reste court, alors que le monogramme seul
laisse courir la construction sur tout le carré.

Le trait y est relevé à 1,75 et tenu à 75 % — à la taille du titre, 0,8 passerait sous le pixel,
et le trait plein tournerait à la rayure contre les lettres de la police.

La composition étant décorative, elle est `aria-hidden` et doublée du titre en clair pour les
lecteurs d'écran : sans cela on y entendrait « épertoire des rchitectes iocésains ».

Bodoni Moda est **auto-hébergée** (`@fontsource/bodoni-moda`, poids 400, ~30 kio) : le site publié
ne fait aucun appel à Google Fonts. Le monogramme seul (`ui/SiteMark.vue`) reste disponible pour
les emplois où le titre ne tient pas — couverture, impression, vignette.

### Les couleurs

Quatre variables portent tout le reste de la feuille de style (`assets/css/main.css`, `:root`) :

| Variable | Valeur | Emploi |
|---|---|---|
| `--encre` | `#1c1a17` | le fond du bandeau, le bloc de titre du pied, et le texte courant |
| `--pied-fond` | `#2b2622` | le fond du pied, d'un ton plus clair que le bloc qu'il porte |
| `--accent` | `#00445e` | le filet sous le bandeau et les boutons actifs |
| `--marque` | `#1c1a17` | le A-compas : favicon, tableau, facettes |
| `--pastille` | `#b9b1a5` | le disque sur lequel il est posé dans la page |
| `--lien` | `#7a2518` | les liens ; le bleu profond de l'accent ne s'y confond pas |
| `--lien-visite` | `#b9b1a5` | les liens déjà suivis, et la couleur du titre |

Le gris chaud des liens visités est volontairement pâle, mais il faut le savoir : sur le fond clair
il donne un contraste d'environ 2:1, là où un texte courant en demande 4,5. Les noms déjà consultés
s'estompent donc nettement. Si c'est trop, deux variantes tiennent mieux la lecture — garder
`#b9b1a5` pour le seul filet sous le lien, ou prendre un gris chaud plus dense comme `#8a8277`
(≈ 3,5:1).

### Le signe : marque et favicon

Un seul signe pour l'onglet et pour la page, **le A-compas** (`A.compas` dans `ui/lettres.js`) :
masse pleine, pattes biseautées, barre médiane remplacée par l'arc que décrit l'instrument.

| Emploi | Rendu | Couleur |
|---|---|---|
| devant un nom, dans le tableau et dans les facettes | le A-compas dans une pastille ronde | lettre `--marque`, disque `--pastille` |
| favicon | le A-compas seul, sans fond | `--marque`, lue dans la feuille de style au chargement |

Le cadrage dans la pastille n'est pas réglé à l'œil : le dessin, arc compris, tient dans un
rectangle de 50,5 sur 44 centré en (22, 23) ; réduit de 0,9 il s'inscrit dans un disque de rayon 32,
le point le plus éloigné venant à moins de cinq unités du bord.

La pastille est posée à **1,45 em**, et non à la hauteur de la capitale : le disque réduit la lettre
qu'il porte, et à 1 em il n'en restait qu'une tache. Elle passe donc la hauteur de la ligne, d'où le
`vertical-align` de −0,38 em qui la recentre sur le nom.

Le favicon est reconstruit au chargement par `src/favicon.js`, à partir de la valeur courante de
`--marque` : c'est ce qui fait de la feuille de style la seule source de la couleur. `index.html`
en porte la version par défaut, compilée, pour que l'onglet ait son icône avant que le script ne
tourne.

Sans fond, un favicon prend celui de l'onglet : une lettre sombre y disparaîtrait sous un thème
sombre. Le SVG emporte donc une règle `prefers-color-scheme` qui le repasse en clair dans ce cas —
une ligne à retirer si l'on veut la couleur en toute circonstance.

Deux réglages tiennent le dessin, et l'un déséquilibre l'autre : la **proportion carrée** (44 × 46),
sans quoi la lettre ne fait que sept pixels de large pour onze de haut, et le **contre-poinçon
large**, qui se referme le premier dès qu'on épaissit. Sous 20 px, les bouts ronds de l'arc
dépassent des jambes en deux petits renflements ; un arc de 6,5 raccourci (2,5 → 41,5) les
supprime, au prix du débord qui fait justement l'instrument — le réglage est noté dans
`ui/lettres.js`.

### L'entrée du titre

À l'arrivée, le titre s'écrit comme il a été dessiné : les lignes de construction se tracent, la
capitale vient s'y poser, le mot suit. Les trois groupes — lettre et mot qu'elle entraîne — se
décalent de 0,16 s, de sorte que la lecture aille de gauche à droite ; l'ensemble dure 1,3 s.

Trois points de fabrique :

- `pathLength="1"` ramène tous les traits de construction à une longueur de 1, ce qui permet de les
  faire tracer d'un même pas sans mesurer chaque chemin ;
- les états de départ sont dans les `@keyframes` et non dans les règles de base, les animations
  portant `backwards` : hors animation — `prefers-reduced-motion`, ou tout autre contexte — tout
  reste visible, et rien n'a besoin d'être rétabli ;
- les mots sont en `inline-block`, faute de quoi la translation ne prendrait pas ; mais un
  `inline-block` escamote l'espace qu'il porte en fin, d'où `white-space: pre`, sans quoi le titre
  se lit « Répertoire desArchitectesDiocésains ».

L'entrée ne se joue qu'une fois : le bandeau reste monté d'une vue à l'autre.

## L'échelle typographique

Trois niveaux de texte et trois de titre, sur le modèle de dots-vue : un jeu de valeurs pour le
poste de travail, un autre pour l'écran étroit, les rapports entre niveaux restant les mêmes de
part et d'autre. Tout est dans `:root`, et le passage se fait à 48 rem.

| Variable | Poste de travail | Écran étroit | Emploi |
|---|---|---|---|
| `--t-base` | 16 px | 15 px | ce qui se lit : notices, tableau, listes |
| `--t-ui` | 16 px | 13 px | ce qui se manœuvre : barres, facettes, boutons |
| `--t-note` | 16 px | 13 px | ce qui accompagne : effectifs, mentions |
| `--t-h3` | 18 px | 17 px | |
| `--t-h2` | 21 px | 19 px | |
| `--t-h1` | 28 px | 24 px | |
| `--t-logo` | 34 px | 23 px | le titre du site |

Le plancher est de **16 px au poste de travail** — rien n'y descend plus bas — et de **13 px sur
écran étroit**, où la place manque. Si l'interface paraît trop présente, ce sont `--t-ui` et
`--t-note` qu'il faut baisser, et eux seuls : 14 ou 15 px y rendraient une hiérarchie sous le texte
courant.

Deux exceptions, et elles vont en sens inverse l'une de l'autre :

- les **champs de saisie** gardent leurs 16 px partout (`font-size: max(16px, 1em)`), y compris sur
  écran étroit où le reste descend à 13 : en deçà, iOS agrandit la page dès qu'un champ prend le
  focus. Les barres d'outils posent en conséquence une hauteur commune pour leurs champs et leurs
  boutons ;
- les **effectifs de la barre de lettres** restent proportionnels à leur libellé (`0.75em`) : ce
  sont des annotations attachées à une lettre, non du texte à lire.

Sur écran étroit, le titre du site passe à la ligne entre ses groupes. Une capitale et le mot
qu'elle ouvre forment un groupe insécable, et les espaces qui séparent les groupes sont dans le
gabarit, hors d'eux : c'est la seule façon d'éviter qu'un navigateur ne coupe entre la capitale et
son mot, ce qu'il fait volontiers entre deux boîtes `inline-block` voisines. Et surtout pas de
`nowrap` sur l'ensemble : la ligne serait alors infiniment large, les mots prendraient leur largeur
maximale et le titre déborderait au lieu de se replier.

## Écrans étroits

Les points de rupture sont ceux des autres sites de l'équipe — **1024 px** et **768 px** —, et le
comportement est celui de dots-vue.

**Sous 1024 px, les filtres passent en panneau** par-dessus la page : `position: fixed`, 85 vw
plafonnés à 440 px, pleine hauteur, ombre portée, glissement de 0,25 s depuis la gauche, sur un
fond noir à 45 %. Le panneau se ferme par sa croix, par le fond, ou par la touche d'échappement. Le
bouton « afficher les filtres » de la barre d'outils l'ouvre, comme il dépliait la colonne. Il est
**fermé à l'ouverture de la page** à cette largeur — on n'ouvre pas une page sur son panneau de
filtres — et ouvert au-dessus, où il tient dans la colonne de gauche.

**Sous 768 px, le tableau se replie en blocs.** Deux colonnes de 28 et 72 % ne laisseraient aux
noms qu'une centaine de pixels sur un téléphone ; chaque notice devient donc un bloc — le nom, puis
le dénombrement et les communes, puis la citation —, séparé du suivant par le filet qui séparait
les lignes. L'en-tête perd sa seconde cellule, qui ne nommait qu'une colonne disparue, et garde la
première : c'est elle qui porte le tri par nom.

Deux détails qui ne se devinent pas : la largeur de colonne étant posée en attribut de style par le
composant, il faut un `!important` pour la lever en mode replié ; et le retrait pendant du nom
étant porté par sa propre ligne, la cellule ne doit pas l'ajouter une seconde fois, faute de quoi
le nom part au milieu de l'écran.

## Le bandeau et le pied de page

Les deux reprennent la disposition des sites DOTS.

Le **bandeau** porte, de gauche à droite : la marque compacte de l'École — celle que servent les
sites ELEC, en blanc —, le titre, et le logo de l'API, celui de la barre de navigation des sites
DOTS. Ce dernier est fait pour un fond clair, un losange d'encre portant le mot en réserve :
`filter: invert(1)` le retourne pour le fond sombre, et comme le dessin est en noir et blanc
l'inversion est exacte et n'introduit aucune teinte. Les trois éléments se centrent les uns sur
les autres ; en `baseline`, le logo venait poser son bas sur la ligne de base du titre et se
trouvait trop haut. Rien d'autre n'y figure : la mention de direction est descendue au pied de
page, avec les autres mentions.

Le **pied** joue sur deux fonds, comme les autres sites de l'équipe : le bloc du titre garde
l'encre du bandeau et vient border la colonne de gauche, le reste est d'un ton plus clair. Il tient
en trois colonnes : le titre de l'édition à gauche, dans la didone du bandeau ;
les liens en colonne aussitôt après ce bloc — Présentation, Bibliographie, Mentions légales,
Contact, Huma-Num, Documentation de l'API ; le logo complet de l'École à droite. Les trois liens externes sont ceux
des autres sites de l'équipe et ont été vérifiés. Sous 62 rem, les colonnes se replient l'une sous
l'autre.

## Les deux familles

Deux polices, et deux seulement, toutes deux **auto-hébergées** (`@fontsource`, importées dans
`src/main.js`) : le site publié ne fait aucun appel à Google Fonts.

| Variable | Police | Emploi |
|---|---|---|
| `--titre` | **Bodoni Moda** (400, 600) | le titre du site, et lui seul : c'est une marque, non un niveau de titre |
| `--texte` | **Jost** (400, 500, 600) | tout le reste : titres de page, corps de texte, interface |

`--sans` reste nommée là où l'intention est « élément d'interface » et vaut aujourd'hui `--texte` :
la distinction pourra être rétablie sans tout reprendre.

Jost est une géométrique de la famille des Futura : elle s'accorde à la didone, l'une et l'autre
venant du même moment typographique. Sa hauteur d'œil est en revanche plus basse que celle d'une
linéale ordinaire, de sorte que le texte courant paraît plus petit à corps égal — à surveiller sur
les longues biographies, où un corps de 1,04 rem rendrait peut-être mieux.

Une réserve : les titres de facettes sont des `h3` placés dans l'article, et héritaient donc de la
didone. Ils reprennent `--sans` explicitement — ce sont des étiquettes, pas des titres.

## Ce qui manque, et ce qu'il faut côté API

Une fonctionnalité attend un point d'entrée qui n'existe pas encore dans `architectes-app` :

- **Carte.** Les communes validées portent désormais des coordonnées (table `localisation`,
  colonne `long_lat`), mais aucune route ne les expose : `/buildings` et `/places` ne renvoient ni
  `long_lat` ni code INSEE. Aucune vue cartographique n'a donc été écrite — elle n'aurait rien à
  afficher. Dès que l'API livre ces champs, une vue Leaflet s'ajoute sur le modèle de
  `ListLeafletMap.vue` de dil-vue.

## Déploiement

`yarn build --config prod` produit `dist/`, à servir sous le chemin déclaré par
`VITE_APP_APP_ROOT_URL`.
L'application est une SPA à historique HTML5 : le serveur doit renvoyer `index.html` pour toute
adresse inconnue sous ce chemin, sans quoi les URL de notices rechargées à la main donneront un 404
du serveur web.

```nginx
location /architectes/ {
    alias /var/www/architectes-vue/dist/;
    try_files $uri $uri/ /architectes/index.html;
}
```
