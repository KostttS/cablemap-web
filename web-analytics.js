/* CableMap anonymous marketing-page counters. No cookies, visitor IDs, or full referrers. */
(() => {
  'use strict';
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || navigator.webdriver) return;
  const pages = {
    '': 'home', 'index.html': 'home', 'he.html': 'he', 'fr.html': 'home', 'sv.html': 'home', 'launch.html': 'launch',
    'guides/structured-cabling-documentation.html':'structured_cabling',
    'guides/patch-panel-port-mapping.html':'patch_panel',
    'guides/offline-cable-mapping.html':'offline',
    'guides/free-cable-mapping-software.html':'free_mapping',
    'guides/netzwerkdokumentation-uebergabe-checkliste.html':'structured_cabling',
    'guides/netwerkbekabeling-oplevering-checklist.html':'structured_cabling',
    'guides/natverksdokumentation-patchpanel-portar.html':'patch_panel',
    'guides/nettverksdokumentasjon-endringer-ekom.html':'structured_cabling',
    'guides/yleiskaapelointi-dokumentointi-huolto.html':'structured_cabling',
    'guides/datakabling-dokumentation-aflevering.html':'structured_cabling',
    'guides/five-outlet-field-checklist.html':'structured_cabling'
  };
  if (location.origin !== 'https://kosttts.github.io' ||
      !location.pathname.startsWith('/cablemap-web/')) return;
  const page = pages[location.pathname.slice('/cablemap-web/'.length)];
  if (!page) return;
  const params = new URLSearchParams(location.search);
  const known = {facebook:'facebook',fb:'facebook',instagram:'instagram',ig:'instagram',linkedin:'linkedin',threads:'threads',telegram:'telegram',email:'email',gmail:'email',b2b_email:'email',google:'google',bing:'bing'};
  const domainMatches = (host, domain) => host === domain || host.endsWith('.' + domain);
  function source() {
    if (params.get('cm_analytics_test') === '1') return 'test';
    const utm = (params.get('utm_source') || '').toLowerCase();
    if (Object.prototype.hasOwnProperty.call(known, utm)) return known[utm];
    if (utm) return 'other';
    if (params.has('fbclid')) return 'facebook';
    if (!document.referrer) return 'direct';
    try {
      const ref = new URL(document.referrer), h = ref.hostname.toLowerCase();
      if (ref.origin === location.origin && ref.pathname.startsWith('/cablemap-web/')) return 'internal';
      if (domainMatches(h,'facebook.com') || h === 'fb.com') return 'facebook';
      if (domainMatches(h,'instagram.com')) return 'instagram';
      if (domainMatches(h,'linkedin.com') || h === 'lnkd.in') return 'linkedin';
      if (domainMatches(h,'threads.net') || domainMatches(h,'threads.com')) return 'threads';
      if (h === 't.me' || domainMatches(h,'telegram.org')) return 'telegram';
      if (h === 'mail.google.com' || domainMatches(h,'outlook.com') || h === 'mail.yahoo.com') return 'email';
      if (/^(?:www\.)?google\.[a-z.]{2,12}$/.test(h)) return 'google';
      if (domainMatches(h,'bing.com')) return 'bing';
    } catch {}
    return 'other';
  }
  const channel = source();
  function track(event) {
    // Only three enum strings are transmitted. No auth/session token or form contents.
    fetch('https://gitazpqcxebisfslqvup.supabase.co/rest/v1/rpc/cm_track_website_event', {
      method:'POST', headers:{apikey:'sb_publishable_AQzBgpCVRbVQbVoc5nRHhQ_5QlIi2C7','Content-Type':'application/json'},
      credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
      body:JSON.stringify({p_page:page,p_source:channel,p_event:event})
    }).catch(()=>{});
  }
  let viewed=false;
  function countVisiblePage() {
    if (viewed || document.visibilityState !== 'visible' || document.prerendering) return;
    viewed=true;
    track('page_view');
  }
  document.addEventListener('visibilitychange',countVisiblePage);
  document.addEventListener('prerenderingchange',countVisiblePage);
  countVisiblePage();
  document.addEventListener('click',event=>{
    if(!event.isTrusted) return;
    const a = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!a) return;
    try {
      const link = new URL(a.href,location.href);
      if (link.hostname==='apps.apple.com' && link.pathname.includes('/id6850371305')) track('ios_click');
      else if (link.hostname==='play.google.com' && link.searchParams.get('id')==='com.cabelmap.app') track('android_click');
    } catch {}
  },true);
})();
