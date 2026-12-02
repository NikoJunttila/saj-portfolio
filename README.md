## After deploying the redesign

The Portfolio filter needs two new fields in PocketBase. Until they exist and
works are tagged, `/portfolio` shows every work and hides the dropdown.

1. In the PocketBase admin (`https://pocket.junttila.dev/_/`), collection
   `works`: add field `category` (Select, single, values `illustrations` and
   `game_assets`) and field `year` (Number, no decimals). Both optional.
2. Log in at `/admin`, open **Manage Works** and press **Tag untagged works**.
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

Local builds: `npm run build` needs Node 20 or 22 for the Vercel adapter step.
Tests: `npm test`.
