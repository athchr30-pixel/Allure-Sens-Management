# Allure & Sens

Application de catalogue et de gestion de commandes conçue pour Cloudflare Pages + Cloudflare D1.

## Fonctionnalités incluses
- Création de compte et connexion par courriel + mot de passe (mot de passe haché côté serveur, session HttpOnly).
- Stock privé par compte : chaque vendeur ne lit et ne modifie que ses articles.
- Catalogue public limité aux articles explicitement publiés.
- Publication / dépublication sans supprimer le stock.
- Commandes conservées avec statuts `En attente`, `Acceptée`, `Refusée`.
- Une commande ne décrémente pas le stock; plusieurs commandes peuvent porter sur le même article.
- Aucune expiration automatique et aucun paiement en ligne.

## Déploiement Cloudflare (à faire dans le tableau de bord)
1. Créer une base **D1** nommée `allure-sens-db`.
2. Copier son identifiant et remplacer `REMPLACER_PAR_ID_D1` dans `wrangler.toml`.
3. Exécuter le fichier `migrations/0001_init.sql` dans la console SQL de D1, ou lancer `npx wrangler d1 migrations apply allure-sens-db --remote` depuis un environnement Wrangler connecté.
4. Créer un projet **Workers & Pages > Pages** en important ce dépôt GitHub. Framework preset : `None`; commande de build : vide; dossier de sortie : `.`.
5. Dans les paramètres du projet Pages, ajouter une liaison D1 : variable `DB`, base `allure-sens-db`.
6. Déclencher un nouveau déploiement.

## Limites à régler avant une utilisation commerciale
- Les notifications par courriel ne sont pas branchées; elles nécessitent un fournisseur d'envoi de courriels et une clé secrète.
- Les images sont conservées en base sous forme de données encodées et limitées à environ 1,8 Mo. Pour un catalogue important, migrer les images vers Cloudflare R2.
- Prévoir politique de confidentialité, conditions d'utilisation, sauvegardes et tests de sécurité avant d'ouvrir largement le service.
