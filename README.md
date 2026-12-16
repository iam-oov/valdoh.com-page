# valdoh.com

Static site. No build step, no dependencies — plain HTML, one stylesheet and two small scripts.

```
index.html                          landing: header + filterable project grid
memodi/index.html                   project detail page
screen-freeze-detector/index.html   project detail page
style.css                           shared styles
project-page.js                     detail pages: EN/ES switch, install tabs, copy buttons
site-header.js                      <site-header> custom element: title, breadcrumb, EN/ES switch
site-footer.js                      <site-footer> custom element shared by every page
img/                                assets
deploy/                             systemd unit for the server
```

Adding a project is pasting one `<article class="work">` block into the grid in `index.html`.
A detail page is `<project>/index.html` with `<body class="project">`, its Spanish strings in a
`<script type="application/json" id="i18n-es">` block, a `<site-header page-title="…">` whose
`slot="brand"` and `slot="tools"` children add the subtitle and the pills, and
`/site-header.js`, `/project-page.js` and `/site-footer.js` loaded at the end, in that order. Add the new path to the stamp and check lists in
`.github/workflows/deploy.yml`.

## Local preview

```bash
python3 -m http.server 8088
```

## Production

Served from the same home server as [memodi](https://github.com/iam-oov/memodi), behind the
existing Cloudflare Tunnel. Canonical host is `https://www.valdoh.com`; the apex redirects to it.

### One-time setup

**1. Confirm the tunnel is dashboard-managed**

```bash
systemctl cat cloudflared
```

`--token` in `ExecStart` means public hostnames are managed in the Zero Trust dashboard (step 3).
If it reads `--config /etc/cloudflared/config.yml` instead, the ingress rules go in that file
above the catch-all `service: http_status:404`.

**2. Clone and serve**

Clone as user `memodi` — the workflow deploys as that user, and the unit runs as it:

```bash
sudo -u memodi git clone https://github.com/iam-oov/valdoh.com-page.git /home/memodi/valdoh.com-page
```

A plain `sudo git clone` leaves the worktree owned by root. The site still serves (the files stay
world-readable) but every CI deploy fails, because `git reset --hard` as `memodi` hits both a
permission error and git's dubious-ownership guard. Recover with
`sudo chown -R memodi:memodi /home/memodi/valdoh.com-page`.

Install the unit from an account with full sudo. `memodi`'s sudoers entry is scoped to
`systemctl restart memodi` alone, so it cannot do this itself:

```bash
sudo install -m 644 /home/memodi/valdoh.com-page/deploy/valdoh-site.service \
  /etc/systemd/system/valdoh-site.service
sudo systemctl daemon-reload
sudo systemctl enable --now valdoh-site
curl -sI http://127.0.0.1:8088/ | head -1   # 200
```

Binds to `127.0.0.1` — cloudflared connects locally, so the LAN must not reach the port
directly. Same reason memodi binds to loopback. The served root is pinned with `--directory`
rather than `WorkingDirectory`, so a CWD that failed to apply cannot expose `/` through the
tunnel.

**3. Cloudflare public hostname**

Zero Trust → Networks → Tunnels → the existing tunnel → Public Hostnames → Add:

| Hostname          | Service                 |
| ----------------- | ----------------------- |
| `www.valdoh.com`  | `http://localhost:8088` |
| `valdoh.com`      | `http://localhost:8088` |

Both DNS records are created automatically, proxied.

**4. Apex → www redirect**

Rules → Redirect Rules → Create rule:

- **When**: `Hostname` `equals` `valdoh.com`
- **Then**: Dynamic redirect, status `301`, preserve query string
- **Expression**: `concat("https://www.valdoh.com", http.request.uri.path)`

The redirect fires at Cloudflare's edge, so apex traffic never reaches the tunnel. The apex
hostname in step 3 exists only so the record resolves through Cloudflare — it is never served.

## Deploy

Automatic on every push to `main` — `.github/workflows/deploy.yml` SSHes into the server through
the tunnel, resets the clone to `origin/main`, and checks the three main routes return 200.
No restart step: the file server reads from disk on every request.

It needs four repo secrets, the **same values already set on the memodi repo**:

```bash
gh secret set CF_ACCESS_CLIENT_ID     --repo iam-oov/valdoh.com-page
gh secret set CF_ACCESS_CLIENT_SECRET --repo iam-oov/valdoh.com-page
gh secret set PI_SSH_USER             --repo iam-oov/valdoh.com-page   # memodi
gh secret set PI_SSH_KEY              --repo iam-oov/valdoh.com-page < ~/.ssh/<deploy-key>
```

Manual deploy, if you ever need it:

```bash
ssh memodi@pi.valdoh.com 'cd ~/valdoh.com-page && git pull'
```

## Verify

```bash
curl -sI https://www.valdoh.com | head -1                                 # 200
curl -sI https://www.valdoh.com/memodi/ | head -1                         # 200
curl -sI https://valdoh.com | rg -i '^(HTTP|location)'                    # 301 -> www
curl -s -o /dev/null -w '%{http_code}\n' https://memodi.valdoh.com/login  # 302, memodi untouched
```
