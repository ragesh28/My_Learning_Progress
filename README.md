# My Learning Progress

[GitHub Pages site](https://ragesh28.github.io/My_Learning_Progress/)

Study Data Structures and Algorithms with interactive examples, a Python roadmap, and an AI engineering learning path.

- **DSA Home** explains data structures and algorithms, compares Linear Search and Binary Search on the same sorted array, and introduces time and space complexity.
- **Learn DSA** tracks progress through 57 topics, a starter checklist, and a 150-problem practice plan. Progress is saved in the current browser.
- **Deep DSA** has searchable trees for data structures, algorithms, and techniques. Open **More details** on any topic for an explanation, step controls, related topics, and a free external visualization. **Two Pointers** includes five variations with their own examples.
- **AI Engineering** lists your current and target levels across 49 skills and includes a six-stage small-GPT project with an interactive next-token walkthrough. The notebook holds papers, links, and study notes with categories, tags, and reading status.

Visitors can read lessons and public notes. **Login** in the top navigation unlocks private notes and note editing for the owner. If a visitor selects **Add note**, they see the password prompt. Each editor offers **Save as private** and **Save as public**. For notes saved on the previous site, log in on the same browser and select **Import notes** if that option appears.

## Local development

Use Node.js 24. Run `npm ci`, then `npm run dev` and open [http://localhost:5173](http://localhost:5173).

To test login and shared notes locally, copy `.dev.vars.example` to `.dev.vars` and set `OWNER_PASSWORD` to a local test password. In a second terminal run `npm run dev:notes`. Keep both commands running. The local Worker applies the SQL migrations and stores test notes in `.wrangler/state`.

```powershell
Copy-Item .dev.vars.example .dev.vars
# Edit OWNER_PASSWORD in .dev.vars, then start the notes server.
npm run dev:notes
```

Run `npm run build` to type-check both the site and the notes Worker and build the site into `dist/`.

## Publish on GitHub Pages

GitHub Pages serves the public React site. The notes API runs on a managed Cloudflare Worker with a D1 database. It checks the owner session before returning private notes or accepting changes. [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Cloudflare D1 documentation](https://developers.cloudflare.com/d1/)

The only repository secret is **`OWNER_PASSWORD`**. It goes in **Settings → Secrets and variables → Actions** and is the passphrase you type in the site’s **Login** dialog. The configured variable **`VITE_NOTES_API_URL`** is the notes service address. [GitHub Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)

The **Deploy learning site** workflow on `main` uses a short-lived GitHub OIDC identity to update the notes server, checks that owner login is configured, and publishes the site. To change the password, update the secret and rerun that workflow on `main`. [GitHub Actions OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect)
