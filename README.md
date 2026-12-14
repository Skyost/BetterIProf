<div align="center">

<img src="extension/icons/plane.svg" alt="" width="96">

# Better I-Prof

**Peut mieux faire. Voilà qui est fait.**

Une extension pour Chrome et Firefox qui offre à I-Prof le relooking qu’il attend depuis 2003.

[![Vérifications](https://forge.apps.education.fr/hdelaunay/betteriprof/badges/main/pipeline.svg)](https://forge.apps.education.fr/hdelaunay/betteriprof/-/pipelines)

[**Essayer la démo**](https://hdelaunay.forge.apps.education.fr/betteriprof/) · [**Télécharger**](#installation) · [Signaler un problème](https://forge.apps.education.fr/hdelaunay/betteriprof/-/issues)

</div>

Le [dépôt principal sur La Forge des communs numériques éducatifs](https://forge.apps.education.fr/hdelaunay/betteriprof) accueille le code, les tickets et les contributions. [GitHub](https://github.com/Skyost/BetterIProf) héberge un miroir du code.

| Avant | Après |
| :---: | :---: |
| ![I-Prof d’origine : boutons dégradés, fond #6666FF et police Times](apercu-2003.png) | ![Le même accueil avec Better I-Prof : cartes, illustration et typographie moderne](apercu.png) |

<sub>Captures de la démo, avec des données fictives.</sub>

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

> [!NOTE]
> Le badge **v5** et la mention « Enfin conforme ! » sont des clins d’œil. Seule la déclaration du site fait foi pour l’accessibilité : elle reste lisible au survol du pied de page, à l’impression et quand l’habillage est désactivé.

## 🎮 Essayer sans compte

La [démo en ligne](https://hdelaunay.forge.apps.education.fr/betteriprof/) reproduit I-Prof V4 avec des données fictives. Les formulaires n’envoient rien. Cliquez sur **Retour en 2003** pour comparer, puis faites un tour par [un message](https://hdelaunay.forge.apps.education.fr/betteriprof/#message), [le dossier](https://hdelaunay.forge.apps.education.fr/betteriprof/#dossier), [les diplômes](https://hdelaunay.forge.apps.education.fr/betteriprof/#diplomes) ou [l’aperçu du CV](https://hdelaunay.forge.apps.education.fr/betteriprof/#edition).

<p align="center">
  <img src="apercu-courrier.png" alt="Boîte de réception sur mobile" width="260">
  &nbsp;
  <img src="apercu-dossier.png" alt="Onglets du dossier dépliés sur mobile" width="260">
</p>

## ⚙️ Installation

### Versions stables

Les [versions stables](https://forge.apps.education.fr/hdelaunay/betteriprof/-/releases) sont publiées sur La Forge.

- **Chrome** : décompressez `better-i-prof-chrome.zip`. Dans `chrome://extensions`, activez le **mode développeur**, cliquez sur **Charger l’extension non empaquetée** et choisissez le dossier ([aide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)).
- **Firefox** : ouvrez `better-i-prof-firefox.xpi` s’il est proposé avec la version. Sinon, chargez `better-i-prof-firefox.zip` depuis `about:debugging#/runtime/this-firefox` avec **Charger un module complémentaire temporaire** ([aide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)). Ce chargement temporaire prend fin au redémarrage du navigateur.

Ouvrez ensuite I-Prof comme d’habitude depuis votre portail académique. Si la page était déjà ouverte, terminez vos saisies puis rechargez-la. Si le menu de l’extension signale qu’elle n’a pas accès à I-Prof, cliquez sur **Autoriser sur I-Prof**.

Pour rechercher une mise à jour, ouvrez le menu de Better I-Prof et cliquez sur **Vérifier sur La Forge**. L’extension compare la version installée à la dernière version stable publiée. Si une version plus récente existe, un lien permet de consulter les nouveautés et de télécharger les fichiers. L’installation reste manuelle.

### Versions en développement

Pour essayer les derniers changements de la branche `main`, téléchargez les archives de test [Chrome](https://hdelaunay.forge.apps.education.fr/betteriprof/better-i-prof-chrome.zip) ou [Firefox](https://hdelaunay.forge.apps.education.fr/betteriprof/better-i-prof-firefox.zip). Ces archives sont mises à jour après chaque compilation réussie.

Ensuite, la procédure est la même.

## 🔒 Vie privée et limites

- **Vos données I-Prof restent dans votre navigateur.** L’habillage fonctionne localement et n’enregistre que deux préférences, `enabled` et `theme`. La police DM Sans est embarquée avec sa licence OFL.
- **Seul le bouton de vérification contacte l’API de La Forge.** La Forge reçoit votre adresse IP lors de cette requête. L’extension ne transmet ni contenu d’I-Prof, ni cookies, ni version installée.
- **Rien n’est remplacé, tout est habillé.** Les vrais liens, champs et boutons d’I-Prof restent en place. Une action faite avec Better I-Prof est donc une action réelle sur I-Prof.
- **Périmètre restreint** : les chemins HTTPS `/iprof/*` des domaines académiques listés dans [le manifeste](extension/manifest.json). Les pages de connexion sont ignorées, et les applications ouvertes depuis I-Prof (SIAM, etc.) gardent leur apparence.
- **Testé** sur la démo et sur des pages réelles de l’académie de Normandie, dans Chromium et Firefox. Les autres académies et certaines démarches en session authentifiée restent à vérifier.

Une rubrique s’affiche mal ? Désactivez **Habillage moderne** et [ouvrez un ticket](https://forge.apps.education.fr/hdelaunay/betteriprof/-/issues) en précisant la rubrique et le navigateur. N’y joignez ni informations personnelles, ni messages, ni adresse contenant des paramètres de session.

> [!IMPORTANT]
> Better I-Prof est un projet indépendant et humoristique. Il n’est ni affilié ni approuvé par le ministère de l’Éducation nationale.

## 🛠️ Développer

<details>
<summary>Compiler, tester et publier</summary>

Avec Node.js 22.18 ou supérieur :

```sh
npm ci
npm run build   # extensions, ZIP et démo autonome dans dist/
```

| Commande | Fonction |
| --- | --- |
| `npm run dev` | Recompile à chaque changement. Rechargez ensuite l’extension depuis la page de gestion du navigateur. |
| `npm run typecheck` | Vérifie les types TypeScript. |
| `npm run lint` / `npm run lint:fix` | Exécute ESLint, typescript-eslint et ESLint Stylistic, avec ou sans corrections automatiques. |
| `npm test` | Compile, inspecte les archives et teste l’extension et la démo dans Chromium. |
| `npm run check` | Enchaîne le lint et les tests. |

Avant le premier `npm test`, installez Chromium avec `npx playwright install chromium`. Les tests simulent les pages académiques et couvrent les réglages, la navigation au clavier, le maintien des saisies, les boutons image, l’impression, les largeurs de 320 à 1 280 px et l’audit Axe. Pour valider le manifeste Firefox : `npx web-ext lint --source-dir dist/firefox --warnings-as-errors`.

La démo compilée, `dist/demo.html`, fonctionne aussi hors ligne. Le [pipeline de La Forge](.gitlab-ci.yml) teste les contributions et publie la démo et les deux ZIP de test sur Pages depuis `main`. La [publication des versions stables](RELEASING.md) se fait séparément.

</details>

## Licence

Better I-Prof est distribué sous [licence MIT](LICENSE) © 2026 Hugo Delaunay. La police DM Sans conserve sa licence SIL Open Font License 1.1. Les deux licences accompagnent les extensions et la démo autonome.

## 🙏 Sources

La reconstitution d’I-Prof V4 s’appuie sur [l’aide I-Prof](https://iprof.adc.education.fr/iprof/aide/Enseignant/IP-E-ECR06_Services.htm), des [captures de l’accueil et des services](https://www.snalc-versailles.fr/uploads/annexes-mouvement-inter-departemental-des-enseignants-du-premier-degre-rs-2023-95.pdf#page=4), la [notice de connexion dans l’Eure](https://27-site.fsu-snuipp.fr/IMG/pdf/annexe_1_-_saisie_des_voeux.pdf#page=2) et les sélecteurs HTML observables dans [iProf Beautifier](https://github.com/bibear/iProf-Beautifier).
