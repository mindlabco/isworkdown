// Is Work Down? status widget for ServiceNow Service Portal: Server Script
// Fetches status on the ServiceNow server, so it works even when staff browsers can't reach outside sites.
// Needs outbound HTTPS from your instance to isworkdown.com (or set a MID Server below).
(function () {
	var BASE = 'https://isworkdown.com/';
	var MID_SERVER = ''; // optional: name of a MID Server if your instance can't call the internet directly
	var appIds = (options.apps || 'teams,outlook,files,office,copilot,signin').split(',');
	var title = options.title || 'Microsoft 365 status';
	var RANK = { ok: 0, warn: 1, bad: 2 }, WORD = { ok: 'Working', warn: 'Having problems', bad: 'Down' }, SYM = { ok: '✓', warn: '!', bad: '✕' };

	function getJson(path) {
		var r = new sn_ws.RESTMessageV2();
		r.setEndpoint(BASE + path);
		r.setHttpMethod('get');
		r.setHttpTimeout(10000);
		if (MID_SERVER) r.setMIDServer(MID_SERVER);
		var res = r.execute();
		if (res.getStatusCode() != 200) throw 'HTTP ' + res.getStatusCode();
		return JSON.parse(res.getBody());
	}

	try {
		var status = getJson('status.json'), apps = getJson('apps.json').apps, s = status.services || {};
		var rows = [];
		for (var i = 0; i < appIds.length; i++) {
			var id = String(appIds[i]).trim(), app = null;
			for (var j = 0; j < apps.length; j++) if (apps[j].id == id) app = apps[j];
			if (!app) continue;
			var st = (s[id] && RANK[s[id].status] != null) ? s[id].status : 'ok';
			rows.push({ id: id, name: app.name, status: st, word: WORD[st], order: i, todo: st == 'ok' ? '' : app[st][1] });
		}
		rows.sort(function (a, b) { return (RANK[b.status] - RANK[a.status]) || (a.order - b.order); });
		var bad = 0, warn = 0, names = [];
		for (var k = 0; k < rows.length; k++) {
			if (rows[k].status == 'bad') bad++;
			if (rows[k].status == 'warn') warn++;
			if (rows[k].status != 'ok' && names.length < 3) names.push(rows[k].name);
		}
		var level = bad ? 'bad' : warn ? 'warn' : 'ok', n = bad + warn;
		data.rows = rows;
		data.level = level;
		data.symbol = SYM[level];
		data.headline = level == 'ok' ? title + ': nothing is down' : n + (n == 1 ? ' app has' : ' apps have') + ' problems';
		data.sub = level == 'ok' ? 'All ' + rows.length + ' apps are working' : names.join(', ') + (n > 3 ? '…' : '');
		var mins = Math.round((new Date().getTime() - new GlideDateTime(status.checked.replace('T', ' ').replace(/\..*$/, '').replace('Z', '')).getNumericValue()) / 60000);
		data.checked_ago = mins < 1 ? 'just now' : mins < 60 ? mins + ' min ago' : Math.floor(mins / 60) + ' h ago';
	} catch (e) {
		data.error = true;
		data.level = 'warn';
		data.symbol = '?';
		data.headline = 'Status unavailable';
		data.sub = 'Could not reach isworkdown.com';
		gs.warn('Is Work Down widget: ' + e);
	}
})();
