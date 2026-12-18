# ClockMyLoad

Trucking booking calendar, detention clock, BOL handling, and profit-per-load for owner-operators and small carriers.

## Put it live (GitHub route)
1. Create a new public GitHub repo named `clockmyload`.
2. Upload these three files to the repo root: `index.html`, `CNAME`, `README.md`. Do not upload the zip itself.
3. Repo Settings > Pages > Source: Deploy from a branch > `main` / `(root)` > Save.
4. In that same Pages screen, Custom domain: `clockmyload.com` > Save. Check Enforce HTTPS once it appears.
5. In Porkbun Domain Management > clockmyload.com > DNS: remove the default parking/Easy Links records for the root and www if they conflict, then add:
   - A  @    185.199.108.153
   - A  @    185.199.109.153
   - A  @    185.199.110.153
   - A  @    185.199.111.153
   - CNAME  www  YOUR-GITHUB-USERNAME.github.io
6. DNS can take a while to spread. When it lands, https://clockmyload.com shows this page instead of Porkbun's "A Brand New Domain!" placeholder.

Note: the Porkbun screen asking for a favicon (ICO/PNG/JPEG) is the Easy Links placeholder editor, not where index.html goes. Skip the favicon for now.
