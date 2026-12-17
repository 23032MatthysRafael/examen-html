# Application Web Full-Stack — Next.js, Drizzle ORM, PostgreSQL & Docker

Application web CRUD développée avec **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Drizzle ORM** et **PostgreSQL**, conteneurisée avec **Docker** et déployée derrière un reverse proxy **Apache HTTPS**.

---

## Architecture du projet

Le projet repose sur une séparation claire entre la base de données, les actions serveur et l'interface client :

```text
├── app/
│   ├── layout.tsx            # Structure globale (Navbar + contenu + Footer)
│   ├── page.tsx              # Page d'accueil
│   └── <entite>/page.tsx     # Page serveur qui charge les données depuis PostgreSQL
├── components/
│   ├── Navbar.tsx            # Barre de navigation
│   ├── Footer.tsx            # Pied de page
│   └── <Manager>.tsx         # Composant client ("use client") : formulaires, recherche, tris, liste
├── db/
│   ├── index.ts              # Connexion Drizzle à PostgreSQL
│   └── schema.ts             # Définition des tables SQL et des types TypeScript
├── lib/
│   ├── <entite>.ts           # Server Actions ("use server") : CRUD (Create, Read, Update, Delete)
│   └── filters.ts            # Fonctions universelles de recherche, filtrage combiné et tri
├── Dockerfile                # Build multi-étapes (deps -> builder -> runner standalone)
├── docker-compose.yaml       # Orchestration des conteneurs `web` (port 3001) et `db` (PostgreSQL)
└── drizzle.config.ts         # Configuration de Drizzle Kit
```

### Flux de fonctionnement

1. **Lecture (`Read`)** : `app/<entite>/page.tsx` appelle la fonction `get...()` dans `lib/<entite>.ts` côté serveur et transmet les données initiales à `<Manager>.tsx`.
2. **Écriture (`Create` / `Update` / `Delete`)** : Les formulaires de `<Manager>.tsx` déclenchent les _Server Actions_ de `lib/<entite>.ts`, qui exécutent les requêtes Drizzle puis rafraîchissent la page via `revalidatePath()`.
3. **Recherche, filtres et tris** : Exécutés instantanément côté client via `lib/filters.ts` (`searchItems`, `filterItems`, `sortItems`).

---

## Configuration des variables d'environnement (`.env`)

Le fichier `.env` n'est jamais versionné sur GitHub. Il doit contenir les **5 variables** attendues par `docker-compose.yaml` :

```env
POSTGRES_USER=utilisateur
POSTGRES_PASSWORD=motdepasse
POSTGRES_DB=database
DATABASE_URL=postgres://utilisateur:motdepasse@localhost:5433/database
SECRET=cle_secrete_aleatoire
```

> **Règle importante sur `DATABASE_URL` :**
>
> - **En développement local Windows (`npm run dev`)** : utiliser **`@localhost:5433`** (Next.js tourne sur Windows et attaque le port exposé de PostgreSQL).
> - **Dans Docker (test local complet ou déploiement VM)** : utiliser **`@db:5432`** (Next.js et PostgreSQL communiquent sur le réseau interne Docker via le nom de service `db`).

---

## 1. Développement local (VS Code + `npm run dev`)

Idéal pour modifier le code avec rechargement instantané (nécessite un conteneur PostgreSQL actif sur le port `5433`).

1. Vérifier que `DATABASE_URL` dans `.env` utilise **`@localhost:5433`**.
2. Synchroniser le schéma Drizzle avec la base locale :
   ```powershell
   npx drizzle-kit push
   ```
3. Lancer le serveur de développement :
   ```powershell
   npm run dev
   ```
4. Ouvrir **`http://localhost:3001`**.

---

## 2. Test Docker complet en local (Windows / PowerShell)

Permet de valider la compilation `npm run build` et l'exécution en conteneurs avant l'envoi sur la VM.

1. Passer `DATABASE_URL` dans `.env` sur **`@db:5432`**.
2. Construire et démarrer les conteneurs en arrière-plan :
   ```powershell
   docker compose up -d --build
   ```
3. Créer les tables dans le conteneur PostgreSQL du projet :
   ```powershell
   docker build --target builder -t mon-site-builder .
   $net = (Split-Path -Leaf (Get-Location)).ToLower() + "_default"
   docker run --rm --network $net --env-file .env mon-site-builder npx drizzle-kit push
   ```
4. Ouvrir **`http://localhost:3001`**.
5. Arrêter les conteneurs pour libérer le port `3001` :
   ```powershell
   docker compose down
   ```

---

## 3. Déploiement sur la VM Linux (Production)

> **Bonne pratique :** Nommer les dépôts GitHub et dossiers uniquement en minuscules avec tirets (_kebab-case_, ex. `mon-site-web`) pour éviter tout conflit de casse avec Docker et Linux.

### Étape A — Arrêter un éventuel projet précédent

```bash
cd ~/mon-site-web && sudo docker compose down -v
```

### Étape B — Cloner le dépôt et créer le `.env`

```bash
cd ~
git clone [https://github.com/23032MatthysRafael/](https://github.com/23032MatthysRafael/)<nom-du-depot>
cd <nom-du-depot>
nano .env
```

Coller les 5 variables d'environnement en veillant à mettre **`@db:5432`** dans `DATABASE_URL`, puis sauvegarder (`Ctrl + O`, `Entrée`, `Ctrl + X`).

### Étape C — Démarrer Docker et pousser le schéma SQL

```bash
sudo docker compose up -d --build
sudo docker build --target builder -t mon-site-builder .
sudo docker run --rm --network "$(basename "$PWD" | tr '[:upper:]' '[:lower:]')_default" --env-file .env mon-site-builder npx drizzle-kit push
```

### Étape D — Vérifications

```bash
sudo docker ps
curl -I [http://127.0.0.1:3001](http://127.0.0.1:3001)
```

- `sudo docker ps` doit afficher uniquement `127.0.0.1:3001->3001/tcp` et `5432/tcp` (aucun port exposé sur `0.0.0.0`).
- `curl -I` doit renvoyer `HTTP/1.1 200 OK`.

### Étape E — Configuration Apache & Pare-feu (uniquement sur une VM vierge)

Si la VM n'est pas encore configurée pour rediriger HTTPS (`443`) vers `127.0.0.1:3001` :

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo a2enmod ssl proxy proxy_http
sudo cp /etc/apache2/sites-available/default-ssl.conf /etc/apache2/sites-available/sslvhot1.conf
sudo nano /etc/apache2/sites-available/sslvhot1.conf
```

Ajouter dans `<VirtualHost *:443>` sous `DocumentRoot /var/www/html` :

```apache
ProxyPreserveHost On
ProxyPass / [http://127.0.0.1:3001/](http://127.0.0.1:3001/)
ProxyPassReverse / [http://127.0.0.1:3001/](http://127.0.0.1:3001/)
```

Activer la configuration et recharger Apache :

```bash
sudo a2dissite default-ssl.conf
sudo a2ensite sslvhot1.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
```

### Arrêter l'application sur la VM

```bash
cd ~/<nom-du-depot>
sudo docker compose down
```
