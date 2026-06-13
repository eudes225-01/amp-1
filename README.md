# Avant-Métré BTP 🇧🇯

Application web d'estimation de coût de construction au Bénin :
- Analyse automatique des **cotes d'un plan** par IA : **images (JPG/PNG) gratuites pour tous**, **PDF réservés aux comptes Premium** → formulaire pré-rempli modifiable
- Choix de la **ville** → fondation recommandée automatiquement (zone géotechnique)
- Génération du **DQE**, du **BPU** et des **sous-détails de prix**
- Prix basés sur le **Répertoire des Prix de Référence 2023** (République du Bénin)
- **Compte utilisateur** obligatoire (inscription / connexion)
- **Export PDF premium** payant via **FedaPay** (page de garde personnalisable : titre, maître d'ouvrage, lieu, logo, couleur)

---

## 1. Lancer en local

```bash
npm install
npm run dev
```

Le site tourne sur http://localhost:5173

---

## 2. Configuration (src/config.js)

Tout se règle dans **`src/config.js`** :

| Constante | Rôle |
|---|---|
| `FEDAPAY_PUBLIC_KEY` | Clé **publique** FedaPay (pk_live_...). Déjà renseignée. ⚠️ Ne jamais mettre la clé secrète (sk_live_...) dans le code. |
| `PRIX_PREMIUM_FCFA` | Prix de l'export PDF (2000 FCFA par défaut, modifiable) |
| `ADMIN_EMAIL` | Email qui reçoit les notifications d'inscription (archinova87@gmail.com) |
| `DEV_EMAILS` | Emails développeur : premium débloqué automatiquement, sans payer |
| `EMAILJS` | Identifiants EmailJS pour recevoir un email à chaque inscription |

### Configurer EmailJS (notifications d'inscription)

1. Va sur https://www.emailjs.com et connecte-toi (même compte que pour FESTY GC)
2. **Email Services** → ajoute un service Gmail relié à `archinova87@gmail.com` → copie le **Service ID**
3. **Email Templates** → crée un template avec ce contenu :

   ```
   Nouvelle inscription sur Avant-Métré BTP !

   Nom : {{user_name}}
   Email : {{user_email}}
   Date : {{date}}
   ```

   Destinataire ("To email") : `archinova87@gmail.com` → copie le **Template ID**
4. **Account** → copie ta **Public Key**
5. Colle les 3 valeurs dans `EMAILJS` de `src/config.js`

Tant que ces champs sont vides, l'inscription fonctionne quand même mais aucun email n'est envoyé.

---

## 3. Comptes utilisateurs — limite à connaître

L'authentification est un **MVP côté navigateur** : les comptes sont stockés en
localStorage (mot de passe haché en SHA-256) sur l'appareil de l'utilisateur.

Conséquences :
- Un utilisateur qui change de navigateur/téléphone devra recréer un compte
- Pas de récupération de mot de passe
- Le statut premium est aussi stocké sur l'appareil

C'est suffisant pour lancer et collecter des inscriptions par email. Pour une vraie
gestion des comptes (et une vérification fiable des paiements), prévois une étape 2
avec **Firebase Auth** ou **Supabase** + vérification des transactions FedaPay par
**webhook** côté serveur.

---

## 4. Analyse de plan par IA (proxy requis — ta clé API Anthropic côté serveur)

L'analyse automatique des cotes d'un plan (image ou PDF) appelle l'API
Anthropic (Claude). Le navigateur ne doit **jamais** contenir ta clé API : il
faut un petit serveur relais (proxy) qui appelle l'API avec ta clé **côté
serveur**. Le dossier **devis-btp-server** (fourni séparément) contient un
exemple de serveur Express pour ça.

- En local : lance le serveur (port 3001) puis crée un fichier `.env` à la racine de ce projet :

  ```
  VITE_ANTHROPIC_PROXY_URL=http://localhost:3001/api/analyze-plan
  ```

- En production : mets l'URL de ton serveur déployé (voir section hébergement),
  avec ta clé API Anthropic dans les variables d'environnement du serveur.

**Comportement du site :**
- **Images (JPG/PNG)** : analyse automatique **gratuite** pour tous les comptes.
- **PDF** : réservé aux comptes **Premium**. Un compte gratuit qui dépose un PDF
  voit s'ouvrir la modale Premium.
- **Si l'analyse échoue ou n'est pas fiable** (confiance faible/moyenne, ou
  erreur), l'app explique à l'utilisateur comment importer une image qui
  fonctionnera mieux : photo prise bien droite (sans angle), bonne luminosité,
  cotes et chiffres bien lisibles, et au besoin plusieurs photos zoomées par
  zone pour les grands plans. La saisie manuelle reste toujours disponible.
- Sans proxy configuré (`VITE_ANTHROPIC_PROXY_URL` vide), l'analyse automatique
  échoue proprement et affiche le même message d'aide ; la saisie manuelle reste
  disponible.

---

## 5. Hébergement (gratuit)

### A. Le proxy IA sur Render

1. Crée un dépôt GitHub avec le contenu de **devis-btp-server**
2. Sur https://render.com → **New → Web Service** → connecte le dépôt
3. Build command : `npm install` — Start command : `npm start`
4. Dans **Environment**, ajoute ta clé API Anthropic (`ANTHROPIC_API_KEY`), jamais dans le code du site
5. Déploie → note l'URL, ex. `https://devis-btp-server.onrender.com`

> Le plan gratuit de Render "endort" le serveur après 15 min d'inactivité :
> la première analyse peut prendre ~30 s à se réveiller. C'est normal.

### B. Le site sur Vercel

1. Crée un dépôt GitHub avec le contenu de **devis-btp-app**
2. Sur https://vercel.com → **Add New → Project** → importe le dépôt
3. Framework : **Vite** (détecté automatiquement)
4. Dans **Environment Variables**, ajoute :
   `VITE_ANTHROPIC_PROXY_URL` = `https://TON-SERVEUR.onrender.com/api/analyze-plan`
5. **Deploy** → ton site est en ligne sur `https://ton-projet.vercel.app`

(Alternative : Netlify fonctionne pareil. GitHub Pages est possible mais moins
pratique pour les variables d'environnement.)

---

## 6. Personnaliser les calculs

- **Prix matériaux** : `src/data/prix.js` → `PRIX_MATERIAUX` (réf. RPR 2023)
- **Ratio main d'œuvre** : `RATIO_MAIN_OEUVRE` (35% par défaut)
- **Ratios de quantités par m²** : `RATIOS_QUANTITES` (à affiner avec ton expérience chantier)
- **Villes / sols / fondations** : `VILLES`
- **Coefficients de finition** : `COEFF_FINITION`
- **Marge entrepreneur / TVA** : `MARGE_ENTREPRENEUR` (12%), `TVA` (18%)

---

## Structure du projet

```
src/
├── App.jsx              # Application principale (3 étapes)
├── components/Auth.jsx  # Inscription / connexion
├── config.js            # ⚙️ Configuration (FedaPay, EmailJS, prix premium)
├── data/prix.js         # Base de prix RPR 2023, villes, génération DQE
├── utils/format.js      # Formatage des nombres (compatible jsPDF)
├── utils/pdf.js         # Export PDF (page de garde, DQE, BPU, sous-détails)
├── index.css
└── main.jsx
```

⚠️ **Avertissement affiché aux utilisateurs** : ceci est un avant-métré. Il est
conseillé de consulter une entreprise pour une réelle quantification, en prenant
en compte une étude de sol.
