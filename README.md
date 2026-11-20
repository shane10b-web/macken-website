# Macken Christmas

An interactive Secret Santa delivery for Laoise, with a two-stage gift reveal and a Christmas world behind it. The application is static and has no runtime services. The design uses self-hosted fonts, illustrated SVGs, Canvas snow and optional synthesized audio.

## Local development

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The build writes the deployable site to `dist/`.

## Deploy on Cloudflare Pages

1. Push the project to the connected GitHub repository and grant Cloudflare access to that repository. The source contains the surprise, so keep the repository private if it needs to stay secret.
2. In Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git**. Select `shane10b-web/macken-website` and use `main` as the production branch.
3. Set the framework preset to **Vite** or **None**, the build command to `npm run build`, and the output directory to `dist`. Leave the root directory at the repository root. Set `NODE_VERSION` to `22.16.0` if your Pages build image requires an explicit version.
4. Deploy and open the assigned `pages.dev` address. Test the reveal and certificate there before adding the public domain. Anyone with the preview URL may be able to open the gift.
5. If you prefer to upload manually, build locally and use **Pages → Direct Upload** to upload `dist/` to a new Direct Upload project.

## Connect macken.ie from Blacknight

1. Add `macken.ie` as a zone in the same Cloudflare account as the Pages project. Compare Cloudflare’s imported DNS records with Blacknight’s current zone, including existing mail records, before switching nameservers.
2. At Blacknight, open the domain’s nameserver settings and replace the existing nameservers with the two assigned to this specific zone by Cloudflare. If the domain has an existing DNSSEC/DS record, coordinate removing that record before changing nameservers and re-enable DNSSEC with Cloudflare’s new DS record after the zone becomes active.
3. Wait for Cloudflare to show the zone as active. In the Pages project, open **Custom domains → Set up a custom domain**, enter `macken.ie`, and follow the prompted DNS setup. Wait for the custom domain and certificate to become active.
4. Visit `https://macken.ie/` over HTTPS and retest the share preview, copy, download and both reveal inputs. If desired, add `www.macken.ie` separately and redirect it to the apex.

### Email forwarding and registration

When Laoise is ready, enable **Email Routing** for the Cloudflare zone, verify the destination inbox, and create a custom address for `laoise@macken.ie`. Review any existing MX records first so you do not interrupt another mail service. Send a test message and confirm its delivery before treating the address as active. Cloudflare Email Routing handles incoming forwarding. Outgoing mail under the custom address requires a separate sending setup.

For registration control, use Blacknight’s .ie change-of-registrant process and confirm its requirements with Blacknight. DNS hosting, mail routing, and the domain registrant change are separate operations.

## Physical iPhone checks

- Drag the ribbon in either direction and hold on the box for 1.5 seconds. Repeat after lifting early or moving outside the hold area. Confirm the tap alternatives and VoiceOver labels.
- Open the snow globe, swipe it and check that scrolling works elsewhere on the page. Check landscape rotation and the notch and home indicator.
- With Reduce Motion enabled, confirm the reveal is still understandable. Turn sound on explicitly, then off again. Test native sharing and saving the PNG in Safari.
- Reload after opening the gift and verify both replay and the shortcut to the Christmas world. Private browsing or blocked storage may affect the shortcut across visits.
