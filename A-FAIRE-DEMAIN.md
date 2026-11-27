# À faire demain

Mis à jour le 27 novembre 2026.

## Nouveau (27 novembre) : placement des points d'après ta carte BQC

- Tes scans sont copiés dans `reference/` (exclu de git : notes manuscrites et cartes de l'Académie, à ne pas publier).
- Le tableau « Coordonnées des points BQC » est recopié dans `scripts/placement-points/coordonnees-bqc.mjs` (250 points).
- La grille de la carte est recalée sur la tête 3D (`scripts/placement-points/grille.mjs`) : `placer.mjs` donne la position 3D d'un point à partir de sa ligne et de sa colonne.
- Les 10 points du « Bộ thăng » sont recalculés : corrections de 1 à 8 mm.
- Tous les points sont placés (255 : les 250 du tableau, plus 165, 243, 283, 329 et 399, dessinés sur la carte mais absents du tableau). Ce qui a été lu sur la carte en plus du tableau (côtés, points qui partagent la même case, oreille, dessous du nez) est dans `scripts/placement-points/ajustements.mjs`.
- **À faire par toi**, dans Supabase > SQL Editor, dans cet ordre :
  1. `supabase/data/bo-thang-positions-carte.sql` : corrige les 10 points du Bộ thăng (un point déjà déplacé à la main n'est pas touché).
  2. `supabase/data/points-bqc.sql` : ajoute les 244 autres points. Les points déjà en base (Bộ thăng, ton 26) ne sont pas touchés. Les nouveaux points n'ont pas de nom : l'app affiche leur numéro. Pour modifier un point dans `/admin/points`, il faudra lui donner un nom en français.
- ✅ Les deux fichiers ci-dessus ont été lancés (258 points en base).
- **Côtés des points** : nouvelle colonne `points.cote` (milieu, des deux côtés, droite seulement, gauche seulement). L'éditeur `/admin/points` affiche le reflet des points des deux côtés en plus pâle et propose de choisir le côté. **À faire par toi**, dans le SQL Editor, dans cet ordre :
  1. `supabase/migrations/20261127000000_points_cote.sql` : ajoute la colonne (les points à moins de 1,5 mm du milieu deviennent « milieu », les autres « des deux côtés »).
  2. `supabase/data/points-bqc-cotes.sql` : met les 22 points d'un seul côté à leur place. Le résultat doit lister 22 points.
- **Images de contrôle** dans `reference/` : `verification-face.png`, `-profil.png`, `-oreille.png`, `-dessous-nez.png` (tous les points), `comparaison-bo-thang-face.png` et `-profil.png` (avant / après du Bộ thăng).
- **À vérifier en priorité** : les points de l'oreille (200-204, 54-56, 15), placés à la main d'après le dessin agrandi de l'oreille, et le bas du visage. Sous la bouche, la tête 3D est plus arrondie que le visage dessiné : les points dessinés sur la ligne de la mâchoire (257, 292, 461) tombent un peu à l'intérieur.
- Pas dessinés sur ta carte, donc placés d'après le tableau seul : 18, 52 et 531. 52 et 531 sont mis à droite à cause de leur signe +.

## Où on en est

Fait et poussé sur `origin/dev` (dernier commit : `cc531b7`) :

- Base Supabase (schéma, sécurité RLS), compte administrateur.
- Connexion, session (JWT + refresh token dans `src/proxy.ts`), pages admin protégées, page profil.
- En-tête responsive avec menu burger sur mobile.
- Tête 3D (`public/models/head.glb`, crédits CC BY), vues Face / Profils / Arrière / Dessus.
- Éditeur de points : `/admin/points` (clic sur le visage, numéro Bùi Quốc Châu, noms fr/en/vi).
- Page `/visage` : liste des parcours, étapes, point en cours en rouge, point suivant en orange.
- Minuteur : décompte ou répétitions, pauses, tours, Précédent / Suivant, sons de début et de fin, écran maintenu allumé. Les étapes « des deux côtés » se jouent gauche puis droite.
- Parcours réel « Bộ thăng » inséré en base (`supabase/data/bo-thang.sql`).
- Le build de production passe (`npm run build`).

## 1. Chantier principal : l'éditeur de parcours

Aujourd'hui, un parcours ne peut être créé qu'en SQL. À construire dans `src/app/[locale]/admin/(protected)/parcours/` :

- Liste des parcours (publiés et brouillons), bouton « Nouveau parcours ».
- Fiche du parcours : titre, description et avertissement en fr/en/vi, catégorie (douleur / trouble), nombre de tours, slug.
- Étapes : choisir un point existant, ordre (monter / descendre), côté (gauche, droite, les deux, central), durée ou répétitions avec cadence, pause après l'étape.
- Publier / repasser en brouillon, supprimer.
- Technique fixée à « pression » (décision prise), pas de champ à l'écran.
- Lien depuis `/admin`, à côté de « Gérer les points ».

Les fonctions d'écriture existent déjà dans `src/lib/supabase/queries.ts` : `saveParcours`, `saveEtape`, `deleteParcours`, `deleteEtape`. Il manque l'interface.

## 2. À faire par toi (hors code)

- **Vérifier les 10 points du « Bộ thăng »** dans `/admin/points` après avoir lancé `bo-thang-positions-carte.sql`. Ils sont maintenant placés d'après ta carte, mais restent à quelques millimètres près (davantage sur le front, car la tête 3D n'a pas de cheveux et la ligne O, celle de la naissance des cheveux, est estimée).
- **Écouter les sons** du minuteur et tester sur téléphone (son, écran qui reste allumé, menu burger, panneau des parcours).
- **Décider pour les points des deux côtés** : gauche puis droite (en place aujourd'hui) ou les deux en même temps.
- **Relire l'avertissement médical** du « Bộ thăng » (contre-indications reprises de sites non médicaux).
- **Faire relire le vietnamien** (`messages/vi.json` et les textes du parcours) par une personne qui parle la langue.

## 3. Nettoyer les données de test

Quand le « Bộ thăng » est vérifié, dans Supabase > SQL Editor :

```sql
delete from public.parcours where slug in ('parcours-de-demonstration', 'brouillon-de-demonstration');
delete from public.points where numero in ('T1', 'T2', 'T3');
```

Ton point 26 est conservé.

## 4. Mise en production sur Vercel

1. https://vercel.com > connexion avec GitHub > **Add New > Project** > importer `dien-chan-3d`.
2. Ajouter les deux variables d'environnement (mêmes valeurs que `.env`) :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. **Deploy**. Chaque `git push` sur `dev` redéploie ensuite le site.

Côté Supabase, avant d'ouvrir au public :

- **Authentication > Sign In / Providers > Email** : décocher « Allow new users to sign up ».
- **Authentication > URL Configuration** : mettre l'adresse Vercel dans « Site URL ».
- Vérifier que le mot de passe administrateur est solide.

## 5. Idées pour plus tard

- Donner un nom (fr/en/vi) aux points importés, au moins à ceux des parcours.
- Les formules de ta carte (1 à 44) pourraient devenir des parcours une fois l'éditeur de parcours fait.
- Sur la dernière étape d'un tour, montrer en orange le premier point du tour suivant.
- Message d'erreur si `head.glb` ne se charge pas (aujourd'hui : « Chargement… » sans fin).
- Page d'inscription, si des utilisateurs non administrateurs doivent avoir un compte.
- Remplacer `THREE.Clock` (avertissement de dépréciation dans la console, sans conséquence).

## Rappels

- Ne jamais mettre la clé `sb_secret_` / `service_role` dans le projet ni dans Vercel.
- Supabase gratuit met le projet en pause après environ une semaine sans activité : le relancer depuis la console si les parcours ne s'affichent plus.
- Si tu changes de modèle de tête : relancer `scripts/prepare-head.py`, incrémenter `HEAD_MODEL_VERSION` dans `src/lib/model.ts`, et replacer tous les points.
