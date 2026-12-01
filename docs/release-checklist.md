# EnergyCalc UK release checklist

## Development verification
- Compare the exact PR head with main. Review each change, especially tax periods, standing charges, label formats, worked calculations and the distinction between hypothetical figures and measured performance.
- Run unit tests and the static build. Test the packaged release using Chromium at small and large viewports, including old calculator input invalidation, sitemap routes, canonical URLs, local links and assets. Tests blocking third-party requests do not establish live consent compliance.
- Check the current reference against Ofgem and verify linked source pages. Test contact-mail delivery with the site owner.
- No paid service or ad implementation is approved by this checklist.

## Production host
GitHub Pages has restrictions on using it for an online business: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
Do not assume display advertising is prohibited per se; confirm the permitted use or move the commercial site to suitable hosting. A Cloudflare Pages static release is a possible option on its free tier. Preserve the existing domain, paths, canonical URLs, analytics property and ads.txt. No DNS changes before explicit owner approval.

Suggested Cloudflare Pages configuration (subject to current platform limits and owner approval):
- Existing GitHub repository; no new domain or paid plan.
- Framework preset: none; build command: node scripts/build-static.mjs; output directory: dist.
- Test a non-indexable preview with the release branch before attaching the live domain.
- Save existing DNS records, redirects, SSL and email routing configuration before cutover. Confirm custom domain association before replacing any records. Do not remove mail records. Keep a rollback plan.
- After cutover, verify HTTP/HTTPS and apex/www redirect behaviour, status codes, canonical and robots, ads.txt, sitemap, real user interaction, mobile layouts and errors. Check live 404 handling, caching and Search Console. Do not submit a preview domain for AdSense.

## Advertising and privacy
The site must use an appropriate consent setup before ads run, including Google's certified TCF CMP requirement for relevant advertising in the EEA, UK and Switzerland. Google Privacy & messaging is an option, but confirm availability and test analytics consent as well; avoid overlapping banners or conflicting consent signals. Keep ad loading off until verified. Official requirements: https://support.google.com/adsense/answer/13554116
Owner action: verify dashboard status, contact delivery, and complete or authorize any host/consent changes requiring account access. Do not request another AdSense review until improvements are live and checks recorded. There is no guarantee of approval.
