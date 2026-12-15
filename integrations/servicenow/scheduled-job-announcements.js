// OPTIONAL: Is Work Down? -> Service Portal announcements. Scheduled Script Execution, run every 10 minutes.
// When a watched app has a problem, it creates an announcement; when the app works again, it ends it.
// Test in a sub-production instance first. Field names follow the standard sp_announcement table;
// check them on your instance (System Definition > Tables > sp_announcement) and adjust if needed.
(function () {
	var BASE = 'https://isworkdown.com/';
	var MID_SERVER = '';
	var WATCH = 'teams,outlook,files,office,signin'.split(',');
	var TAG = '[isworkdown:'; // marker kept in the title so we can find our own announcements

	function getJson(path) {
		var r = new sn_ws.RESTMessageV2();
		r.setEndpoint(BASE + path); r.setHttpMethod('get'); r.setHttpTimeout(10000);
		if (MID_SERVER) r.setMIDServer(MID_SERVER);
		var res = r.execute();
		if (res.getStatusCode() != 200) throw 'HTTP ' + res.getStatusCode();
		return JSON.parse(res.getBody());
	}
	var status = getJson('status.json').services || {}, apps = getJson('apps.json').apps;
	for (var i = 0; i < WATCH.length; i++) {
		var id = WATCH[i], app = null;
		for (var j = 0; j < apps.length; j++) if (apps[j].id == id) app = apps[j];
		if (!app) continue;
		var st = status[id] ? status[id].status : 'ok';
		var gr = new GlideRecord('sp_announcement');
		gr.addQuery('title', 'CONTAINS', TAG + id + ']');
		gr.addQuery('active', true);
		gr.query();
		var open = gr.next();
		if (st != 'ok') {
			var title = app.name + (st == 'bad' ? ' is down' : ' is having problems') + ' ' + TAG + id + ']';
			var summary = app[st][0] + ' What to do: ' + app[st][1] + ' Details: https://isworkdown.com/status/';
			if (!open) { gr.initialize(); gr.setValue('from', new GlideDateTime()); }
			gr.setValue('title', title);
			gr.setValue('summary', summary);
			gr.setValue('active', true);
			if (open) gr.update(); else gr.insert();
		} else if (open) {
			gr.setValue('to', new GlideDateTime());
			gr.setValue('active', false);
			gr.update();
		}
	}
})();
