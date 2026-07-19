# Club des Financiers du Nord — v14 portable

Application Node.js/Express portable pour déploiement sur Fly.io, Render, VPS ou Docker.

## Fonctionnalités
- Design public conservé.
- Route admin cachée : `/cfn2008` (alias `/cfn2008ph`).
- Authentification : `admin` / `cfn2008`.
- CRUD événements avec ajout / suppression / édition de photos.
- CRUD membres avec photo, poste et description.
- Galerie d'événements avec swipe gauche/droite.
- Carte événement sans espace vide si aucune image.

## Démarrage local
```bash
npm install
npm start
```

Ouvre ensuite :
- `http://localhost:3000`
- `http://localhost:3000/cfn2008`

## Déploiement Fly.io
1. Déployer ce projet comme application Node.js.
2. Utiliser le `Dockerfile`.
3. Garder le port interne `3000`.
4. Pour conserver les données après redéploiement, monte un volume sur `/data`.

Variables d’environnement utiles :
- `ADMIN_USER=admin`
- `ADMIN_PASSWORD=cfn2008`
- `SESSION_SECRET=une-longue-cle-secrete`
- `DATA_DIR=/data`

## Déploiement Docker
```bash
docker build -t cfn .
docker run -p 3000:3000 cfn
```
