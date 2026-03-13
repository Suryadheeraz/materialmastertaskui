/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"combosch/mm-taskui/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
