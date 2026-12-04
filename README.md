## After deploying the redesign

The Portfolio filter needs two new fields in PocketBase. Until they exist and
works are tagged, `/portfolio` shows every work and hides the dropdown.

1. Log in at `/admin`. The dashboard shows "Database update needed": press
   **Update database**. It adds `category` and `year` to `works`.
2. Open **Manage Works** and press **Tag untagged works**.
   Every untagged work becomes Illustrations with the year it was uploaded.
3. Fix any work that should be Game assets or another year from its edit page.
   Works in a group always share one category and year.
4. Open `/portfolio`: the hamburger and the dropdown box now appear.
5. Optional: delete the old `home_content` records (`offer*`, `style*`,
   `sheet*`, `terms`). The site ignores them.
6. Replace the files in `static/saj/` with the artist's full-size originals
   (same file names), and add `cutlery.png` for the "Ready to order?" section
   when it arrives. Images can also be changed from **Edit commission page**
   in the admin without a deploy.

Database changes live in `src/lib/migrations.ts`. Add an entry there, deploy,
and press **Update database** on the admin dashboard; no need to open the
PocketBase admin. Each change only adds what is missing.

Local builds: `npm run build` needs Node 20 or 22 for the Vercel adapter step.
Tests: `npm test`.
