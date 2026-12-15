// Is Work Down? status widget for ServiceNow Service Portal: Client Controller
api.controller = function ($interval, $scope) {
	var c = this;
	var timer = $interval(function () { c.server.refresh(); }, 5 * 60 * 1000); // refresh every 5 minutes
	$scope.$on('$destroy', function () { $interval.cancel(timer); });
};
