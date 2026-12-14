# Publier Better I-Prof sur La Forge

Les contributions sont à envoyer sur [La Forge](https://forge.apps.education.fr/hdelaunay/betteriprof). Le miroir GitHub reçoit les branches et les tags depuis La Forge. Pour éviter les divergences, ne fusionnez aucune contribution directement sur le miroir.

## Démo et archives de test

Le [pipeline](.gitlab-ci.yml) exécute les vérifications sur les demandes de fusion et la branche principale. Sur `main`, le job `demo` publie la [démo](https://hdelaunay.forge.apps.education.fr/betteriprof/) et les deux archives de test sur Pages. Lorsque vous mettez Playwright à jour, alignez la version de l’image du job `verify` sur celle du fichier `package-lock.json`.

## Version stable

1. Vérifiez la version dans `package.json` et `package-lock.json`. Si nécessaire, utilisez `npm version patch --no-git-tag-version` (ou `minor`, `major`) puis intégrez les modifications à `main`.
2. Depuis le commit validé sur `main`, créez un tag annoté au format `vX.Y.Z`. Le message du tag sert de notes de version. Envoyez uniquement ce tag à `origin`.
3. Ouvrez le [pipeline du tag](https://forge.apps.education.fr/hdelaunay/betteriprof/-/pipelines). Une fois les tests passés, déclenchez manuellement le job `release`. Ce job vérifie que le commit appartient à la branche principale et que la version correspond aux archives.
4. Le [script de publication](scripts/release.ts) dépose les fichiers dans le registre de paquets de La Forge en utilisant le jeton du job. Il crée ensuite la [version](https://forge.apps.education.fr/hdelaunay/betteriprof/-/releases) avec les liens de téléchargement. Il refuse de remplacer une version publiée.

## Signature Firefox

Pour produire le XPI, configurez les variables CI/CD masquées `WEB_EXT_API_KEY` et `WEB_EXT_API_SECRET` avec les [identifiants de signature Mozilla](https://addons.mozilla.org/developers/addon/api/key/). Si les variables sont protégées, protégez aussi les tags `v*` dans les paramètres du dépôt avant de créer le tag.

Quand le job manuel reçoit les deux variables, `web-ext sign` envoie l’extension et une archive des sources de compilation à Mozilla pour signature en mode `unlisted`. La distribution se fait sur La Forge. Sans les deux variables, le job publie les ZIP seuls. Si une seule variable est présente ou si la signature échoue, le job s’arrête avant la publication.
