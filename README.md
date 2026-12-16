<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./docs/readme/banner.png">
    <img src="./docs/readme/banner.gif" width="100%" alt="My Learning Progress. Two pointers move through a sorted array to find the pair that adds to 12.">
  </picture>
</p>

<p align="center">
  <a href="https://ragesh28.github.io/My_Learning_Progress/"><img src="https://img.shields.io/badge/Open_the_live_site-34562B?style=for-the-badge&amp;logo=githubpages&amp;logoColor=white" alt="Open the live site"></a>
  <a href="#try-the-demos"><img src="https://img.shields.io/badge/Try_the_demos-303B30?style=for-the-badge" alt="Try the demos"></a>
  <a href="#development"><img src="https://img.shields.io/badge/Local_setup-303B30?style=for-the-badge" alt="Local setup"></a>
</p>

<p align="center">
  <strong>57</strong> roadmap topics &nbsp;·&nbsp; <strong>88</strong> visual lessons &nbsp;·&nbsp; <strong>49</strong> AI skills
</p>

## Try the demos

Expand a preview to see how it works. Click the preview to run it on the site.

<details open>
<summary><strong>Binary Search</strong> · Which half can you skip?</summary>

When the middle value is smaller than your target, you can continue on the right. Repeat until you find the target or run out of values.

<p align="center">
  <a href="https://ragesh28.github.io/My_Learning_Progress/#deep/alg-binary-search">
    <img src="./docs/readme/binary-search.png" width="618" alt="Binary Search compares the target 12 with the middle value 8 in a sorted array.">
    <br>Open the Binary Search lesson
  </a>
</p>

</details>

<details>
<summary><strong>Next-token prediction</strong> · What can GPT see before it predicts “sat”?</summary>

At this step, the model sees “The cat”. A causal attention mask blocks later tokens from influencing that prediction.

<p align="center">
  <a href="https://ragesh28.github.io/My_Learning_Progress/#ai/gpt">
    <img src="./docs/readme/next-token.png" width="618" alt="The GPT demo highlights “The cat” as context and “sat” as the next token to predict.">
    <br>Open the small GPT walkthrough
  </a>
</p>

</details>

## Learning paths

| Section | What you can do |
| --- | --- |
| [DSA Home](https://ragesh28.github.io/My_Learning_Progress/#home) | Compare Linear Search and Binary Search, then see how time and space complexity change with input size. |
| [Learn DSA](https://ragesh28.github.io/My_Learning_Progress/#learn) | Track a six-phase Python roadmap and a 150-problem practice plan. Your checkmarks are saved in this browser. |
| [Deep DSA](https://ragesh28.github.io/My_Learning_Progress/#deep) | Search the topic trees, step through examples, and explore all five Two Pointers variations. |
| [AI Engineering](https://ragesh28.github.io/My_Learning_Progress/#ai) | Review the skills inventory and follow six milestones from your first PyTorch model to generating text with a small GPT. |
| [AI Notebook](https://ragesh28.github.io/My_Learning_Progress/#ai/notes) | Browse study notes and organize papers by category, tag, and reading status. |

<details>
<summary><strong>How public and private notes work</strong></summary>

Visitors can read the lessons and public notes. The owner can use **Login** to read private notes and add or edit notes with **Save as public** or **Save as private**.

To bring over notes saved on the previous site, log in on the same browser and choose **Import notes** if it appears. Each note keeps its existing visibility.

</details>

## Development

The site uses **React, TypeScript, and Vite**. GitHub Pages serves the frontend, and a Cloudflare Worker with D1 handles shared notes.

<details>
<summary><strong>Run the site locally</strong></summary>

Use Node.js 24.

```bash
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/). For local login and notes, copy `.dev.vars.example` to `.dev.vars`, set `OWNER_PASSWORD` to a local test password, and run `npm run dev:notes` in a second terminal. The local Worker applies the SQL migrations and uses `.wrangler/state` for local notes.

Run `npm run build` to type-check the frontend and Worker and build the site into `dist/`.

</details>

<details>
<summary><strong>Deploy to GitHub Pages and set the owner password</strong></summary>

| GitHub repository setting | Purpose |
| --- | --- |
| Secret `OWNER_PASSWORD` | The passphrase for **Login**. Set it in **Settings → Secrets and variables → Actions**. |
| Variable `VITE_NOTES_API_URL` | The public URL of the notes service. |

The **Deploy learning site** workflow on `main` uses a short-lived GitHub identity to configure owner login, then publishes the frontend. To rotate the passphrase, update `OWNER_PASSWORD` and run the workflow again on `main`. [GitHub Actions OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect)

[![Deploy learning site](https://github.com/ragesh28/My_Learning_Progress/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/ragesh28/My_Learning_Progress/actions/workflows/deploy.yml)

</details>
