sap.ui.define([], function () {
    "use strict";

    return {
        formatRequestStatus: function (sStatus) {

            if (!sStatus) {
                return sStatus;
            }

            if (sStatus === "M1 Approved") {
                return "In-Progress - Quality Assurance";
            }

            if (sStatus === "Q1 Approved") {
                return "In-Progress - Workshedule";
            }

            return sStatus;
        }
    };
});