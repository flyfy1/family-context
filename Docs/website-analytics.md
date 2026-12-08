# Website analytics

Only `family.integ.life` loads the GA4 production web stream `G-1BT6RCD1CZ`.
Local and self-hosted copies do not load the Google tag. The five public route
names use a fixed product title. Since 2026-12-08 the first page view of a visit
carries the external referrer's origin only (e.g. `https://www.google.com/`;
same host: empty) and the page location keeps the five `utm_*` tags; other query
parameters are dropped. Family names, member IDs, recordings, transcripts,
content, other queries and tokens are not sent to Google.
Enhanced measurement and advertising signals are disabled. No backend storage
or media flow is changed by this frontend integration.
