# ArticleX

L'actualité de l'IA et les articles scientifiques d'arXiv, dans une seule app.

## Installer l'app (Windows)

1. Installe [Git](https://git-scm.com/downloads) et [Node.js](https://nodejs.org) (version 24 ou plus).
2. Ouvre PowerShell dans le dossier où tu veux garder l'app, puis lance ces commandes une par une :

   ```powershell
   git clone https://github.com/Nicolas-Chomier/ArticleX.git
   cd ArticleX
   npm.cmd install
   npx.cmd install-electron
   npm.cmd run package
   ```

3. Copie ce bloc en entier pour créer le raccourci sur le bureau :

   ```powershell
   $raccourci = (New-Object -ComObject WScript.Shell).CreateShortcut("$([Environment]::GetFolderPath('Desktop'))\ArticleX.lnk")
   $raccourci.TargetPath = "$PWD\node_modules\electron\dist\electron.exe"
   $raccourci.Arguments = "`"$PWD\out\ArticleX-win32-x64\resources\app.asar`""
   $raccourci.IconLocation = "$PWD\assets\icon.ico"
   $raccourci.Save()
   ```

4. Double-clique sur « ArticleX » sur le bureau.

Garde le dossier `ArticleX` à sa place : le raccourci en a besoin.

### Mettre à jour

Ferme l'app, puis dans le dossier `ArticleX` :

```powershell
git pull
npm.cmd install
npx.cmd install-electron
npm.cmd run package
```

## Mode d'emploi

### Accueil

Les actualités de Le Monde, ActuIA, Korben, Numerama et Next.

- **Lire** ouvre l'article dans le navigateur. L'actu est ensuite grisée.
- **L'étoile** ajoute l'actu aux favoris.
- **Rafraîchir** recharge les actualités.

### Articles scientifiques

Les articles récents d'arXiv, en anglais.

- **Lire** ouvre la page de l'article, **PDF** ouvre le document.
- **L'étoile** ajoute l'article aux favoris.
- **Charger plus**, en bas de la page, affiche la suite.

### Favoris

Les actualités et les articles gardés, lisibles même sans connexion.

- **La poubelle** retire un favori.
- **Traduire** traduit le titre et le résumé d'un article en français. Il faut d'abord connecter une IA dans les paramètres.

### Paramètres

- **Actus** : les sites affichés sur l'accueil.
- **Filtre des actus** : garde seulement les actualités sur l'IA.
- **Période, catégories et mots-clés** : les articles scientifiques à afficher.
- **Articles scientifiques** : recharge les articles sans attendre.
- **IA** : choisis un modèle d'[Ollama](https://ollama.com) ou de [Claude Code](https://code.claude.com/docs) pour traduire. L'un des deux doit être installé sur le PC.

Le bouton soleil / lune, en haut à droite, change le thème.
