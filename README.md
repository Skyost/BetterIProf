<div align="center">

<img src="extension/icons/plane.svg" alt="" width="96">

# Better I-Prof

**Peut mieux faire. Voilà qui est fait.**

Une extension pour Chrome et Firefox qui offre à I-Prof le relooking qu’il attend depuis 2003.

<p align="center">
  <a href="https://chromewebstore.google.com/detail/better-i-prof/hjbmjnabhbfohoopnkldbpadenhjedoa"><img src="docs/install-chrome.svg" alt="Installer sur Chrome, Edge ou Brave depuis le Chrome Web Store" width="308"></a>
  <a href="https://forge.apps.education.fr/hdelaunay/betteriprof/-/releases/permalink/latest/downloads/better-i-prof-firefox.xpi"><img src="docs/install-firefox.svg" alt="Installer sur Firefox avec le fichier XPI signé par Mozilla, hébergé sur La Forge" width="308"></a>
</p>

[**Essayer la démo**](https://hdelaunay.forge.apps.education.fr/betteriprof/) · [Aide à l’installation](#%EF%B8%8F-installation) · [Signaler un problème](https://forge.apps.education.fr/hdelaunay/betteriprof/-/issues)

[![Vérifications](https://forge.apps.education.fr/hdelaunay/betteriprof/badges/main/pipeline.svg)](https://forge.apps.education.fr/hdelaunay/betteriprof/-/pipelines)

</div>

Le [dépôt principal sur La Forge des communs numériques éducatifs](https://forge.apps.education.fr/hdelaunay/betteriprof) accueille le code, les tickets et les contributions. [GitHub](https://github.com/Skyost/BetterIProf) héberge un miroir du code.

| Avant | Après |
| :---: | :---: |
| ![I-Prof d’origine : boutons dégradés, fond #6666FF et police Times](screenshots/before.png) | ![Le même accueil avec Better I-Prof : cartes, illustration et typographie moderne](screenshots/after.png) |

<sub>Captures de la démo, avec des données fictives.</sub>

> [!IMPORTANT]
> Better I-Prof est un projet indépendant et humoristique. Il n’est ni affilié ni approuvé par le ministère de l’Éducation nationale.

## 📝 Bulletin trimestriel d’I-Prof

| Matière | Appréciation |
| --- | --- |
| **Arts plastiques** | Fidèle au `#6666FF` depuis plus de vingt ans. La constance est une qualité, l’obstination un peu moins. |
| **Typographie** | Times New Roman en 14 px, et du texte dans des GIF. Nous en reparlerons. |
| **Éducation physique** | Refuse obstinément de s’adapter aux téléphones. Dispensé depuis 2007. |
| **Accessibilité** | « Non conforme ». C’est écrit en bas de chaque page, il faut reconnaître son honnêteté. |
| **Vie de classe** | Toujours présent quand il faut consulter un dossier ou demander une mutation. Merci. |

> **Avis du conseil de classe** : passage en **v5** accordé, sous réserve d’installer Better I-Prof.

## ✨ Ce qui change

- **Une vraie page d’accueil** : les six rubriques deviennent des cartes, avec leurs descriptions.
- **Tout est habillé** : courrier, dossier, carrière, affectations, ancienneté, notation, rapports d’inspection, perspectives, CV, services, et même la page d’erreur.
- **Mode clair, mode sombre** ou réglage du système, au choix dans le menu de l’extension.
- **Utilisable sur téléphone** : menu repliable, onglets en liste déroulante, tableaux remis en forme de 320 à 1 280 px.
- **Clavier et lecteurs d’écran** : focus visible, contrôles nommés, sous-menus du dossier ouverts avec la flèche vers le bas et refermés avec Échap.
- **Retour en 2003 en un clic** : désactivez **Habillage moderne** et l’affichage d’origine revient, sans recharger l’onglet.
- **Les petits détails** : un avion en papier remplace la favicon, un badge **v5** s’invite dans le logo et le pied de page annonce enfin « Accessibilité du site : Enfin conforme ! »

## 🎮 Essayer sans compte

La [démo en ligne](https://hdelaunay.forge.apps.education.fr/betteriprof/) reproduit I-Prof V4 avec des données fictives. Les formulaires n’envoient rien. Cliquez sur **Retour en 2003** pour comparer, puis faites un tour par [un message](https://hdelaunay.forge.apps.education.fr/betteriprof/#message), [le dossier](https://hdelaunay.forge.apps.education.fr/betteriprof/#dossier), [les diplômes](https://hdelaunay.forge.apps.education.fr/betteriprof/#diplomes) ou [l’aperçu du CV](https://hdelaunay.forge.apps.education.fr/betteriprof/#edition).

<p align="center">
  <img src="screenshots/after-courrier.png" alt="Boîte de réception sur mobile" width="260">
  &nbsp;
  <img src="screenshots/after-dossier.png" alt="Onglets du dossier dépliés sur mobile" width="260">
</p>

## ⚙️ Installation

- **Chrome, Edge et Brave** — Le bouton **Installer sur Chrome** ouvre la fiche de Better I-Prof sur le Chrome Web Store. Suivez les instructions du navigateur pour ajouter l’extension.
- **Firefox** — En attendant la publication sur [Firefox Add-ons](https://addons.mozilla.org/fr/firefox/addon/better-i-prof/), le bouton **Installer sur Firefox** télécharge le fichier XPI signé par Mozilla depuis La Forge. Si Firefox enregistre le fichier, ouvrez `about:addons`, cliquez sur la roue dentée et choisissez **Installer un module depuis un fichier…**.

Ouvrez I-Prof depuis votre portail académique. Si la page était déjà ouverte, terminez vos saisies puis rechargez-la.

L’habillage est actif par défaut. Pour le régler, ouvrez le menu **Extensions** (la pièce de puzzle à côté de la barre d’adresse) et sélectionnez **Better I-Prof**. Vous pouvez laisser l’icône dans ce menu ou l’épingler à la barre d’outils. Si l’extension signale qu’elle n’a pas accès à I-Prof, cliquez sur **Autoriser sur I-Prof**.

### Versions de La Forge

Les [versions stables de La Forge](https://forge.apps.education.fr/hdelaunay/betteriprof/-/releases) proposent un bouton **Vérifier sur La Forge**. Le XPI Firefox signé reçoit aussi les mises à jour automatiquement. Si vous passez ensuite à la version de Firefox Add-ons, désactivez d’abord la version de La Forge pour éviter que les deux extensions s’exécutent en même temps.

Pour installer les archives ZIP manuellement, suivez les étapes correspondant à votre navigateur.

- **Chrome** — Décompressez `better-i-prof-chrome.zip`. Dans `chrome://extensions`, activez le **mode développeur**, cliquez sur **Charger l’extension non empaquetée** et choisissez le dossier ([aide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)).
- **Firefox** — Chargez `better-i-prof-firefox.zip` depuis `about:debugging#/runtime/this-firefox` avec **Charger un module complémentaire temporaire** ([aide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)). Ce chargement temporaire prend fin au redémarrage du navigateur.

### Versions en développement

Pour essayer les derniers changements de la branche `main`, téléchargez les archives de test [Chrome](https://hdelaunay.forge.apps.education.fr/betteriprof/better-i-prof-chrome.zip) ou [Firefox](https://hdelaunay.forge.apps.education.fr/betteriprof/better-i-prof-firefox.zip). Ces archives sont mises à jour après chaque compilation réussie.

## 🔒 Vie privée et limites

- **Vos données I-Prof restent dans votre navigateur.** L’habillage fonctionne localement et n’enregistre que deux préférences, `enabled` et `theme`. La police DM Sans est embarquée avec sa licence OFL.
 Voir la [politique de confidentialité](PRIVACY.md) du projet.
- **Rien n’est remplacé, tout est habillé.** Les vrais liens, champs et boutons d’I-Prof restent en place. Une action faite avec Better I-Prof est donc une action réelle sur I-Prof.
- **Périmètre restreint** : les chemins HTTPS `/iprof/*` des domaines académiques listés dans [le manifeste](extension/manifest.json). Les pages de connexion sont ignorées, et les applications ouvertes depuis I-Prof (SIAM, etc.) gardent leur apparence.
- **Testé** sur la démo et sur des pages réelles de l’académie de Normandie, dans Chromium et Firefox. Les autres académies et certaines démarches en session authentifiée restent à vérifier.

Une rubrique s’affiche mal ? Désactivez **Habillage moderne** et [ouvrez un ticket](https://forge.apps.education.fr/hdelaunay/betteriprof/-/issues) en précisant la rubrique et le navigateur. N’y joignez ni informations personnelles, ni messages, ni adresse contenant des paramètres de session.

## 🛠️ Développer

<details>
<summary>Compiler, tester et publier</summary>

Avec Node.js 22.18 ou supérieur :

```sh
npm ci
npm run build   # quatre extensions, ZIP, sources pour Mozilla et démo dans dist/
```

| Commande | Fonction |
| --- | --- |
| `npm run build:forge` | Compile la variante Forge pour Chrome et Firefox. |
| `npm run build:store` | Compile les deux extensions destinées aux stores et prépare les sources pour Mozilla. |
| `npm run dev` | Recompile à chaque changement. Rechargez ensuite l’extension depuis la page de gestion du navigateur. |
| `npm run typecheck` | Vérifie les types TypeScript. |
| `npm run lint` / `npm run lint:fix` | Exécute ESLint, typescript-eslint et ESLint Stylistic, avec ou sans corrections automatiques. |
| `npm test` | Compile, inspecte les archives et teste l’extension et la démo dans Chromium. |
| `npm run check` | Enchaîne le lint et les tests. |

Avant le premier `npm test`, installez Chromium avec `npx playwright install chromium`. Les tests simulent les pages académiques et couvrent les réglages, la navigation au clavier, le maintien des saisies, les boutons image, l’impression, les largeurs de 320 à 1 280 px et l’audit Axe. Le [pipeline de La Forge](.gitlab-ci.yml) vérifie aussi les deux variantes Firefox avec `web-ext lint`.

La démo compilée, `dist/demo.html`, fonctionne aussi hors ligne. Depuis `main`, le pipeline publie la démo et les deux ZIP de test Forge sur Pages. Seul le job manuel `release` d’un tag `vX.Y.Z` publie une version stable sur La Forge. Lorsqu’il obtient un XPI signé par Mozilla en mode `unlisted`, il publie aussi le fichier `updates.json` avec l’adresse du XPI versionné et son empreinte SHA-256.

</details>

## 📃 Licence

Better I-Prof est distribué sous [licence MIT](LICENSE). La police DM Sans conserve sa licence SIL Open Font License 1.1. Les deux licences accompagnent les extensions et la démo autonome.

Les logos de Chrome et Firefox utilisés dans les boutons proviennent de [Browser Logos](https://github.com/alrra/browser-logos) et appartiennent à leurs propriétaires respectifs.
