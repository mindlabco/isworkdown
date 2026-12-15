/* Microsoft Clarity: anonymous usage analytics (which pages and buttons people use).
   Runs only on isworkdown.com, never inside embeds (SharePoint, ServiceNow, Teams),
   and never for visitors with Do Not Track or Global Privacy Control turned on.
   Consent is set to "denied" before Clarity loads, so it sets no cookies and
   keeps nothing between visits. Anything typed into a box is hidden from recordings. */
(function () {
  var ID = 'zte9rpkeh2'; // Clarity project "Is Work Down"
  try {
    if (!/(^|\.)isworkdown\.com$/.test(location.hostname)) return;
    if (window.top !== window.self) return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  } catch (e) { return; }
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    c[a]('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', ID);
  try {
    window.clarity('set', 'site', 'isworkdown');
    var mine = JSON.parse(localStorage.getItem('iwd-mine') || 'null');
    window.clarity('set', 'has_dashboard', mine && mine.length ? 'yes' : 'no');
    window.clarity('set', 'has_regions', localStorage.getItem('iwd-azregions') ? 'yes' : 'no');
  } catch (e) { }
})();
