/* Runs before first paint so the page never flashes the wrong theme. */
(function () {
    var root = document.documentElement;
    var dark = window.matchMedia('(prefers-color-scheme: dark)');
    // Themes from before the redesign, mapped to the nearest city.
    var old = { sapphire: 'london', amethyst: 'tokyo', noir: 'london', ruby: 'utah', amber: 'utah', 'neon-red': 'utah', neon: 'utah', emerald: 'vancouver' };
    var defaults = { v: 2, theme: 'london', textSize: 'm', tilt: true, trains: true, backdrop: false, ringCursor: false };
    var saved = {};
    try {
        saved = JSON.parse(localStorage.getItem('prefs') || 'null') || {};
        var legacy = localStorage.getItem('theme');
        if (!saved.theme && legacy) saved.theme = old[legacy] || 'london';
        // "Automatic" used to be stored for everyone, chosen or not, so it moves to the new default once.
        if (saved.v !== 2 && saved.theme === 'auto') saved.theme = 'london';
        saved.v = 2;
    } catch (e) { saved = {}; }
    var prefs = Object.assign({}, defaults, saved);

    function paint() {
        root.setAttribute('data-theme', prefs.theme === 'auto' ? (dark.matches ? 'london' : 'zurich') : prefs.theme);
        root.setAttribute('data-text', prefs.textSize);
    }
    paint();
    dark.addEventListener('change', paint);
    window.SN = { prefs: prefs, defaults: defaults, paint: paint };
})();
