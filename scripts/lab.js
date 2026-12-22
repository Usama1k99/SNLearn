/* App lab: a form that reports which layer handled each step, in platform order. */
(() => {
    const { $, esc } = window.SN;
    const f = { who: $('#labBorrower'), asset: $('#labAsset'), status: $('#labStatus'), due: $('#labDue'), wrap: $('#labDueWrap'), api: $('#labApi') };
    const trace = $('#labTrace'), msg = $('#labMsg'), state = $('#labState');
    const log = (layer, text, how = '') => { const li = document.createElement('li'); li.className = how; li.innerHTML = `<b>${layer}</b> ${esc(text)}`; trace.append(li); };
    const say = (text, bad) => { msg.textContent = text; msg.className = 'lab-msg' + (bad ? ' bad' : text ? ' good' : ''); };
    const past = () => f.due.value && new Date(f.due.value + 'T23:59') < new Date();
    const fresh = () => { trace.innerHTML = ''; say(''); };

    f.status.addEventListener('change', () => {
        fresh();
        const out = f.status.value === 'out';
        f.wrap.hidden = !out;
        state.textContent = f.status.selectedOptions[0].textContent;
        log('UI policy', out ? 'Condition matches. Expected return is now visible and mandatory.' : 'Condition no longer matches. Reverse if false hides the field again.');
    });
    f.due.addEventListener('change', () => { fresh(); log('Client script', past() ? 'onChange: the date is in the past, so it shows an error under the field.' : 'onChange: the date looks fine.', past() ? 'stop' : ''); });
    f.asset.addEventListener('change', () => { fresh(); log('Browser', f.asset.value === 'out' ? 'Nothing happens. The browser has no idea this item is already out.' : 'Nothing to check yet.'); });

    $('#labForm').addEventListener('submit', e => {
        e.preventDefault();
        fresh();
        const out = f.status.value === 'out', viaApi = f.api.checked;
        const stop = (layer, text, tell) => { log(layer, text, 'stop'); say(tell, true); };
        if (viaApi) log('Browser', 'Skipped. An API call never loads the form, so UI policies and client scripts do not run.', 'skip');
        else {
            if (!f.who.value) return stop('Mandatory check', 'Borrower is empty, so the form is not sent.', 'Fill in the borrower.');
            if (out && !f.due.value) return stop('UI policy', 'Expected return is mandatory while the status is Checked out.', 'Add an expected return date.');
            if (out && past()) return stop('Client script', 'onSubmit returned false because the date is in the past.', 'Choose a date from today onwards.');
            log('Client script', 'onSubmit found no problem. The record goes to the server.');
        }
        log('Access control', 'The create rule passes: you have x_acme_equip.guard.');
        if (!f.who.value) return stop('Dictionary', 'Borrower is mandatory on the table itself.', 'The API answered 403: borrower is mandatory.');
        if (out && f.asset.value === 'out') return stop('Business rule', 'Before rule: this asset is on PASS0001039 and still checked out. setAbortAction(true).', 'That item is already out on PASS0001039.');
        log('Business rule', out ? 'Before rule: the asset is free.' : 'Before rule: the status is not Checked out, so its condition does not match.');
        if (out && !f.due.value) return stop('Data policy', 'Expected return is mandatory while checked out. This is the copy of the UI policy that protects the table.', 'The API answered 403: expected_return is mandatory.');
        log('Data policy', 'Mandatory fields are present.');
        log('Database', 'Row inserted.');
        log('Flow', out ? `Trigger matches. A reminder is waiting for the day before ${f.due.value}.` : 'Trigger does not match, so nothing starts.');
        say('PASS0001042 saved.');
    });
    $('#labForm').addEventListener('reset', () => { fresh(); f.wrap.hidden = true; state.textContent = 'Draft'; });
})();
