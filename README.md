# ETERNAL — A Birthday Experience

A responsive romantic birthday website created for Ponnahhh.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Create a production build

```bash
npm run build
npm run preview
```

The production website is generated in the `dist/` folder.

## Deploy to GitHub and Vercel

1. Create a new **public or private** repository on GitHub named `eternal-birthday`.
2. Extract this project ZIP on your computer.
3. Open a terminal inside the extracted `eternal-birthday` folder.
4. Run:

```bash
npm install
git init
git add .
git commit -m "Create ETERNAL birthday website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/eternal-birthday.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

5. In Vercel, choose **Add New → Project**, import the GitHub repository and deploy.
6. Vercel should detect Vite automatically. Build command: `npm run build`; output directory: `dist`.

## Personalise it

- Change the displayed nickname in `src/App.tsx`.
- Edit the welcome message in `src/App.tsx`.
- Change colours and typography in `src/index.css`.

## Notes

- Google Fonts require an internet connection.
- The site currently has no backend and stores no visitor data.
- Test the deployed link on both a phone and a desktop before sharing it.
