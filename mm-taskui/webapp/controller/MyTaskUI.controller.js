sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("com.bosch.mmtaskui.controller.MyTaskUI", {
            onInit: function () {

            },
            onAfterRendering: function() {
    const oWizard = this.byId("CreateProductWizard");
    // const bShowStep2 = this.getModel("view").getProperty("/showStep2"); // or any flag

    // if (bShowStep2) {
    //     const oStep2 = this.byId("step2");
    //     oWizard.goToStep(oStep2, true); // 'true' skips validation of previous steps
    // }
}
        });
    });
