'use strict';
'require view';
'require form';
'require poll';
'require ui';
'require rpc';
'require uci';

const callLogRead = rpc.declare({
    object: 'log',
    method: 'read',
    params: [ 'lines', 'stream', 'oneshot' ],
    expect: { log: [] }
});

const facilities = [
    'kern', 'user', 'mail', 'daemon', 'auth', 'syslog', 'lpr', 'news',
    'uucp', 'cron', 'authpriv', 'ftp', 'ntp', 'security', 'console',
    'cron', 'local0', 'local1', 'local2', 'local3', 'local4', 'local5',
    'local6', 'local7'
];

const severities = [
    'emerg', 'alert', 'crit', 'err', 'warn', 'notice', 'info', 'debug'
];

let currentLogs = {
    app: '',
    core: ''
};

function formatLine(entry, dateFmt) {
    const priority = Number(entry?.priority ?? 0);
    const facility = facilities[Math.floor(priority / 8)] || 'unknown';
    const severity = severities[priority % 8] || 'unknown';

    return `[${dateFmt.format(new Date(entry?.time))}] ${facility}.${severity}: ${entry?.msg}`;
}

function matchesTag(msg, tag) {
    return new RegExp('^' + tag + '(?:\\[\\d+\\])?:').test(msg);
}

async function readLogs() {
    await uci.load('system');

    const entries = await callLogRead(1000, false, true) || [];
    const tz = uci.get('system', '@system[0]', 'zonename')?.replaceAll(' ', '_');
    const ts = uci.get('system', '@system[0]', 'clock_timestyle') || 0;
    const hc = uci.get('system', '@system[0]', 'clock_hourcycle') || 0;
    const dateFmt = new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: (ts == 0) ? 'long' : 'full',
        hourCycle: (hc == 0) ? undefined : hc,
        timeZone: tz
    });

    const app = [];
    const core = [];

    for (const entry of entries) {
        const msg = entry?.msg || '';

        if (matchesTag(msg, 'edunet'))
            app.push(formatLine(entry, dateFmt));
        else if (matchesTag(msg, 'minieap'))
            core.push(formatLine(entry, dateFmt));
    }

    currentLogs = {
        app: app.join('\n'),
        core: core.join('\n')
    };

    return currentLogs;
}

async function readLogsSafe() {
    try {
        return await readLogs();
    }
    catch (err) {
        ui.addNotification(null, E('p', {}, _('Unable to load log data:') + ' ' + err.message));
        return currentLogs;
    }
}

return view.extend({
    load: async function () {
        return await readLogsSafe();
    },

    render: function () {
        let m, s, appOpt, coreOpt;

        m = new form.Map('edunet', _('EDUNET Log'));
        m.readonly = true;

        s = m.section(form.NamedSection, 'general', 'edunet');
        s.tab('app_log', _('Plugin Log'));
        s.tab('core_log', _('Core Log'));

        appOpt = s.taboption('app_log', form.TextValue, '_app_log');
        appOpt.rows = 30;
        appOpt.wrap = false;
        appOpt.readonly = true;
        appOpt.monospace = true;
        appOpt.load = function () {
            return currentLogs.app;
        };

        coreOpt = s.taboption('core_log', form.TextValue, '_core_log');
        coreOpt.rows = 30;
        coreOpt.wrap = false;
        coreOpt.readonly = true;
        coreOpt.monospace = true;
        coreOpt.load = function () {
            return currentLogs.core;
        };

        this.appOpt = appOpt;
        this.coreOpt = coreOpt;

        return m.render().then((root) => {
            poll.add(this.pollLog.bind(this));
            return root;
        });
    },

    pollLog: async function () {
        const map = this.appOpt?.map;

        if (!map || !map.root)
            return;

        const logs = await readLogsSafe();
        const appElement = this.appOpt.getUIElement('general');
        const coreElement = this.coreOpt.getUIElement('general');

        if (appElement && appElement.getValue() !== logs.app)
            appElement.setValue(logs.app);

        if (coreElement && coreElement.getValue() !== logs.core)
            coreElement.setValue(logs.core);
    },

    handleSaveApply: null,
    handleSave: null,
    handleReset: null
});
