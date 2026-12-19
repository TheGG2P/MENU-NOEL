# Notre Noël — tier list à 3 joueurs

## Important
Le projet est préparé, mais la synchronisation en ligne nécessite un projet Supabase.

### 1. Créer le dépôt GitHub
Sur GitHub, crée un dépôt public nommé `notre-noel`, puis téléverse le contenu de ce dossier (pas le dossier parent).

### 2. Créer Supabase
1. Crée un projet sur https://supabase.com
2. Ouvre SQL Editor et exécute le contenu de `supabase.sql`.
3. Dans Project Settings > API, copie Project URL et anon public key.

### 3. Variables d'environnement Vercel
Dans Vercel > projet > Settings > Environment Variables, ajoute :
- `VITE_SUPABASE_URL` = Project URL Supabase
- `VITE_SUPABASE_ANON_KEY` = anon public key

### 4. Déployer
Importe le dépôt GitHub dans Vercel. Framework : Vite. Build command : `npm run build`. Output directory : `dist`.

## Limites de cette première version
- Les cartes photo utilisent pour l'instant des emplacements réservés : les 120 photos devront être ajoutées à la bibliothèque du site.
- La salle et les classements sont synchronisés par Supabase.
- Cette version est un prototype initial : les règles d'accès Supabase sont permissives et doivent être renforcées avant un usage public.
- Le bouton de fin affiche les résultats sur le téléphone qui termine ; l'affichage collectif sera amélioré pour révéler les résultats simultanément quand les trois joueurs ont terminé.
