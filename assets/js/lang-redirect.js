// The root page shows English by default. Browsers whose preferred language
// is German are sent to the German page; without JavaScript the English page
// stays visible and its menu offers Deutsch.
const primary = (navigator.languages && navigator.languages[0]) || navigator.language || '';
if (/^de\b/i.test(primary)) location.replace('de/');
