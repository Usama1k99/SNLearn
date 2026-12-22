/* Career page: suggests a module from two answers and explains the choice. */
(() => {
    const { $ } = window.SN;
    const M = {
        itsm: ['IT Service Management', 'You will work on how requests and outages move through a company.'],
        ham: ['Hardware Asset Management', 'You will track real things from order to disposal.'],
        sam: ['Software Asset Management', 'You will work out what a company owns, what it uses, and where money is wasted.'],
        irm: ['Integrated Risk Management', 'You will turn policy into controls that can be checked.'],
        secops: ['Security Operations', 'You will help security teams decide what to deal with first.']
    };
    const q1 = $('#q1'), q2 = $('#q2'), out = $('#chosen');
    $('#chooser').addEventListener('submit', e => e.preventDefault());
    $('#chooser').addEventListener('change', () => {
        if (!q1.value || !q2.value) { out.innerHTML = ''; return; }
        const want = q2.value, did = q1.value, [name, why] = M[want];
        const same = did === want || did === 'none';
        out.innerHTML = `<h3>${name}</h3><p>${why} ${same ? (did === 'none' ? 'You can learn the background as you go.' : 'Your experience already fits.') : `Your background in ${M[did][0].toLowerCase().replace(/^it /, 'IT ')} is a real advantage here, because the two share tables and teams.`}</p><p class="actions"><a class="btn" href="/${want}/overview">Open ${name}</a>${want !== 'itsm' ? ' <a class="btn alt" href="/itsm/overview">Do ITSM first</a>' : ''}</p>`;
    });
})();
