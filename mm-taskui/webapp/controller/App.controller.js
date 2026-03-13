sap.ui.define(
    [

        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/model/FilterOperator",
        "sap/ui/model/Filter",
        "com/bosch/mmtaskui/controller/RuleHandler",
        "sap/m/Dialog",
        "sap/ui/layout/form/SimpleForm",
        "sap/m/Button",
        "sap/m/Label",
        "sap/m/Input",
        "sap/m/Text",
        "sap/m/MessageToast",
         "com/bosch/mmtaskui/model/formatter"
    ],
    function (BaseController, JSONModel, FilterOperator, Filter, RuleHandler, Dialog,
        SimpleForm,
        Button,
        Label, Input, Text, MessageToast,formatter) {
        "use strict";
        const MOCK_PAYLOAD = {
            "value": [{
                "WERKS": "Y160",
                "MTART": "YFRT",
                "to_Plant_Approver": [
                    {
                        "ID": "QM-L1-123456",
                        "Level": "L1",
                        "ViewName": "QualityManagement",
                        "SubSection": "QualityManagement L1",
                        "to_fieldAttributes": [
                            {
                                "FieldName": "QMPUR",
                                "Editable": false,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "QM in Procurement",
                                "type": "checkbox"
                            },
                            {
                                "FieldName": "PRFRQ",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "Inspection Frequency",
                                "type": "combobox",
                            },
                            {
                                "FieldName": "KZDKZ",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "Documentation Indicator",
                                "type": "input"
                            },
                            {
                                "FieldName": "QZGTP",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "Certificate Type",
                                "type": "combobox"
                            },
                            {
                                "FieldName": "SSQSS",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "QM Control Key",
                                "type": "combobox"
                            }
                        ]
                    },
                    {
                        "ID": "QM-L1-123456",
                        "Level": "L2",
                        "ViewName": "QualityManagement",
                        "SubSection": "QualityManagement L2",
                        "to_fieldAttributes": [
                            {
                                "FieldName": "QMPUR",
                                "Editable": false,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "QM in Procurement",
                                "type": "checkbox"
                            },
                            {
                                "FieldName": "PRFRQ",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "Inspection Frequency",
                                "type": "combobox",
                            },
                            {
                                "FieldName": "KZDKZ",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "Documentation Indicator",
                                "type": "input"
                            },
                            {
                                "FieldName": "QZGTP",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "Certificate Type",
                                "type": "combobox"
                            },
                            {
                                "FieldName": "SSQSS",
                                "Editable": true,
                                "Mandatory": false,
                                "Visibility": true,
                                "Description": "QM Control Key",
                                "type": "combobox"
                            },
                        ]
                    },
                    {
                        "ID": "WS-L1-987654",
                        "Level": "L1",
                        "ViewName": "WorkScheduling",
                        "SubSection": "WorkScheduling L1",
                        "to_fieldAttributes": [
                            { "FieldName": "BASMG", "Editable": true, "Mandatory": false, "Visibility": true, "Description": "Base Quantity", "type": "number" },
                            {
                                "FieldName": "BEARZ",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Processing Time",
                                "type": "number"
                            },
                            {
                                "FieldName": "DZEIT",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Inhouse Production Time",
                                "type": "number"
                            },
                            {
                                "FieldName": "FEVMARCWR",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Production Supervisor",
                                "type": "combobox",
                            },
                            {
                                "FieldName": "FRTME",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Production Unit",
                                "type": "combobox",
                            },
                            {
                                "FieldName": "TRANZ",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Interoperation Time",
                                "type": "number"
                            },
                            {
                                "FieldName": "RUEZT",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Setup Time",
                                "type": "number"
                            },
                            {
                                "FieldName": "SFCMARCWR",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Production Scheduling Profile",
                                "type": "combobox"
                            },
                            {
                                "FieldName": "UEETK",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Unlimited delivery Indicator",
                                "type": "number"
                            },
                            {
                                "FieldName": "UEETO",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Overdelivery Limit",
                                "type": "number"
                            },
                            {
                                "FieldName": "UNETO",
                                "Editable": true,
                                "Visibility": true,
                                "Description": "Underdelivery Limit",
                                "type": "number"
                            }

                        ]
                    }
                ]
            }]
        };

        const FIELD_VALUELIST_MAPPING = {
            "PRFRQ": "InspectionInd",
            "QZGTP": "CertificateTypes",
            "SSQSS": "QMControlKeys",
            "FEVMARCWR": "ProductionSuper",
            "FRTME": "Units",
            "SFCMARCWR": "SchedulingProfiles"
        };

        return BaseController.extend("com.bosch.mmtaskui.controller.App", {
            formatter: formatter,
            onInit() {
                // this._loadOdata();
                // this.localjsonModel();
                var that = this;


                var oContext = that.getOwnerComponent().getModel("context").getData();

                // Now you safely get the ChangeRequestNumber
                var crNumber = oContext.ChangeRequestNumber;
                console.log("CR Number:", crNumber);

                // Now trigger your read call
                // this.loadChangeRequestDetails();



                // this.setModel(new sap.ui.model.json.JSONModel(), "materialHeader");

                this.getView().setModel(new JSONModel({
                    QualityManagement: {},
                    WorkScheduling: {}
                }), "dynamicModel");

                let oManifestModel = this.getOwnerComponent().getModel("ManifestModel");
                oManifestModel.setData({
                    MRP_Planning: {},
                    QualityManagement: {},
                    WorkScheduling: {}
                });

                // this.getView().setModel(new JSONModel({
                //     list: [
                //         { MATNR: "MAT001", MAKT_MAKTX: "Steel Bolt", MTART: "YFRT" }
                //     ]
                // }), "materialModel");

                // this.getView().setModel(new JSONModel({
                //     list: [
                //         { MATNR: "MAT001", WERKS: "Y160" }
                //     ]
                // }), "plantModel");

            },
            onAfterRendering: function () {
                if (sap.ushell?.Container) {
                    var oUser = sap.ushell.Container.getUser();
                    this._loggedInUser = oUser.getId();
                    console.log("Current User:", this._loggedInUser);
                }
            },
            // onAfterRendering: function () {

            //     const oWizard = this.byId("CreateProductWizard");

            //     // assume you dynamically get this ID (for example, from a payload or route)
            //     const sTargetStepId = this.getView().getModel("context").getData().CurrentStep; // dynamic in your case
            //     const oTargetStep = this.byId(sTargetStepId);

            //     if (!oTargetStep) {
            //         console.warn("Step not found yet:", sTargetStepId);
            //         return;
            //     }

            //     // ensure previous steps are validated so wizard allows navigation


            //     // ensure wizard fully initialized before moving (UI5 1.108+ timing fix)
            //     setTimeout(() => {
            //         // Validate all steps before the target (otherwise wizard blocks navigation)
            //          const aSteps = oWizard.getSteps();
            //     for (let oStep of aSteps) {
            //         oWizard.validateStep(oStep);
            //         if (oStep.getId().replace("__component1---App--", "") === sTargetStepId) break; // stop validating once we reach target
            //     }

            //         // Now safely navigate to the target step
            //         oWizard.goToStep(oTargetStep, true);
            //     }, 200); // 200–300ms works well in practice
            // }
            // onAfterRendering: function () {
            //     const oWizard = this.byId("CreateProductWizard");
            //     const sTargetStepId = this.getView().getModel("context").getData().CurrentStep;

            //     if (sTargetStepId !== "QualityManage") {
            //         oWizard.validateStep(this.byId(sTargetStepId));
            //         oWizard.nextStep(); // goes to the next sequential step
            //     }

            // },
            onSelectDocInd(oEvent) {
                this.getView().getModel("context").setProperty("/DocumentationIndicator", true)

            },
            onValidatePress() {
                let oDataModelComponent = this.getOwnerComponent();
                RuleHandler.onValidateRules(this.getView().getModel("context"), oDataModelComponent);
            },
            // _loadOdata() {
            //     let oDataModel = this.getOwnerComponent().getModel();
            //     let oThat = this;
            //     let oFilter = new Filter({ path: "Fixed_Type", operator: FilterOperator.EQ, value1: "InspectionType" })
            //     oDataModel.read("/Value_List", {
            //         filters: [oFilter],
            //         success: function (oData) {
            //             var oTableModel = new JSONModel({ "InspectionInd": oData.results });
            //             oThat.getView().setModel(oTableModel, "oGlobalModel");
            //         },
            //         error: function () {

            //         }
            //     })
            // },
            // _loadOdata() {
            //     let oGlobalModel = new JSONModel({});
            //     this.getView().setModel(oGlobalModel, "oGlobalModel");

            //     this._loadValueList("InspectionType", "/InspectionInd");
            //     this._loadValueList("CertificateType", "/CertificateTypes");
            //     this._loadValueList("QMControlKey", "/QMControlKeys");
            //     this._loadValueList("ProductionSupervisor", "/ProductionSuper");
            //     this._loadValueList("SchedulingProfile", "/SchedulingProfiles");
            //     this._loadValueList("ProductionUnit", "/Units");
            // },

            // _loadValueList: function (type, targetProperty) {
            //     let oDataModel = this.getOwnerComponent().getModel();
            //     let oGlobalModel = this.getView().getModel("oGlobalModel");

            //     let filter = new Filter({
            //         path: "Fixed_Type",
            //         operator: FilterOperator.EQ,
            //         value1: type
            //     });

            //     oDataModel.read("/Value_List", {
            //         filters: [filter],
            //         success: oData => {
            //             oGlobalModel.setProperty(targetProperty, oData.results);
            //         }
            //     });
            // },
            _openMenuFor: function (oEvent, modelName, title) {
                const oButton = oEvent.getSource();
                const oCtx = oButton.getBindingContext(modelName);
                const oRow = oCtx.getObject();

                const oMenu = new sap.m.Menu({
                    items: [
                        new sap.m.MenuItem({
                            text: "View Details",
                            press: () => this.openFormDialog(title, oRow)
                        })
                    ]
                });

                oMenu.openBy(oButton);
            },

            onMaterialMenuPress: function (e) {
                this._openMenuFor(e, "materialModel", "Material Details");
            },

            onPlantMenuPress: function (e) {
                this._openMenuFor(e, "plantModel", "Plant Details");
            },

            onWSMenuPress: function (e) {
                this._openMenuFor(e, "wsModel", "Work Scheduling");
            },

            onQMMenuPress: function (e) {
                this._openMenuFor(e, "qmModel", "Quality Management");
            },

            onSLOCMenuPress: function (e) {
                this._openMenuFor(e, "slocModel", "Storage Location");
            },



            openFormDialog: function (title, obj) {

                const dlg = new Dialog({
                    title,
                    contentWidth: "420px",
                    content: new SimpleForm({
                        editable: false,
                        content: Object.keys(obj).flatMap(key => [
                            new Label({ text: key }),
                            new Text({ text: obj[key] })
                        ])
                    }),
                    endButton: new Button({
                        text: "Close",
                        press: () => dlg.close()
                    })
                });

                dlg.open();
            },



            //             applyEditability: function () {

            //               const oContext = this.getView().getModel("context");
            //               if (!oContext) return;

            //               const sStep = oContext.getProperty("/CurrentStep"); 
            //             //    const sRole = oContext.getProperty("/UserRole"); 
            //             const sRole = sStep;
            //               const oRoleModel = this.getView().getModel("roleModel");

            //                 oRoleModel.setProperty("/wsVisible", false);
            //                 oRoleModel.setProperty("/qmVisible", false);
            //               oRoleModel.setProperty("/wsEditable", false);
            //               oRoleModel.setProperty("/qmEditable", false);
            //               if (sRole === "QualityManage") {
            //                     oRoleModel.setProperty("/qmVisible", true);
            //                  }
            //                  if (sRole === "WorkSchedule") {
            //         oRoleModel.setProperty("/wsVisible", true);
            //     }
            //                 if (sStep === "WorkSchedule") {
            //                     oRoleModel.setProperty("/wsEditable", true);
            //                 }
            //                 if (sStep === "QualityManage") {
            //                     oRoleModel.setProperty("/qmEditable", true);
            //                 }
            //                 oRoleModel.refresh(true);
            // },

            // loadChangeRequestDetails: function () {
            //     let oContext = this.getOwnerComponent().getModel("context");
            //     let sChangeReqId = oContext.getProperty("/changeReqNumber");

            //     let oODataModel = this.getOwnerComponent().getModel();

            //     oODataModel.read(`/Change_Request(${sChangeReqId})/Details`, {
            //         success: (oData) => {
            //             let sObjectId = oData.results?.[0]?.Object_ID;
            //             this.loadMaterialDetails(sObjectId);
            //         }
            //     });
            // },

            //             loadMaterialDetails: function (sMatnr) {
            //                 let oODataModel = this.getOwnerComponent().getModel();
            //                  let oContext = this.getOwnerComponent().getModel("context");
            //                 let sPlant = oContext.getProperty("/Plant");
            //                 let idFilter = [];
            //                 idFilter.push(new Filter("MATNR", FilterOperator.EQ, sMatnr));
            //                 let oThat = this;
            //                 let filteredPlants;
            //                 oODataModel.read("/Mara", {
            //                     urlParameters: {
            //                         "$expand": "plant($expand=to_QualityManagement,to_Storage_Location,to_WorkScheduling),to_Description"
            //                     },
            //                     filters: idFilter,
            //                     success: (oData) => {
            //                         oData = oData.results;
            //                         this.bindMaterialHeader(oData);
            //                         filteredPlants = oData[0].plant.results.filter(
            //                                 p => p.WERKS === sPlant
            //                                 );
            //                         this.bindPlantData(filteredPlants);
            //                         this.bindStorageLocation(filteredPlants[0].to_Storage_Location.results);
            //                         this.bindQualitymanagement(filteredPlants);
            //                         this.bindWorkSchedule(filteredPlants);

            //                         // let Werks = Plant;
            //                         let Mtart = oData[0].MTART;

            //                         this._loadApproverMatrix(sPlant, Mtart);
            //                     },
            //                     error: (oError) => {
            //                         console.log(oError);
            //                     }
            //                 });
            //             },

            //             _loadApproverMatrix: function (Werks, Mtart) {

            //                 let oODataModel = this.getOwnerComponent().getModel();

            //                 let DataRecord;
            //                 let oThat = this;

            //                 oODataModel.read("/SectionApproverMatrix", {
            //                     urlParameters: {
            //                         "$expand": "to_Plant_Approver($expand=to_fieldAttributes)"
            //                     },

            //                     success: (oData) => {
            //                         DataRecord = oData.results;
            //                         const record = DataRecord.find(
            //                             x => x.WERKS === Werks
            //                         );
            //                         if (!record) {
            //                             MessageToast.show("No Approver Rules Found");
            //                             return;
            //                         }
            //                         let oManifestModel = this.getOwnerComponent().getModel("ManifestModel");
            //                 oManifestModel.setProperty("/configData", DataRecord[0].to_Plant_Approver.results);


            //                         this._createDynamicSections(record.to_Plant_Approver.results);

            //                     },
            //                     error: (oError) => {
            //                         console.log(oError);
            //                     }
            //                 });



            //                 // const record = MOCK_PAYLOAD.value.find(
            //                 //     x => x.WERKS === Werks && x.MTART === Mtart
            //                 // );


            //                 // let oModel = this.getOwnerComponent().getModel();

            //                 // oModel.read("/ApproverMatrix", {
            //                 //     filters: [
            //                 //         new Filter("WERKS", FilterOperator.EQ, werks),
            //                 //         new Filter("MTART", FilterOperator.EQ, mtart)
            //                 //     ],
            //                 //     success: (oData) => {
            //                 //         // oData.results is the incoming payload
            //                 //         this._createDynamicSections(oData.results);
            //                 //     },
            //                 //     error: (err) => {
            //                 //         console.error("Error loading approver matrix", err);
            //                 //     }
            //                 // });
            //             },
            //             _createControlForField: function (field, ViewName) {
            //                 const path = `ManifestModel>/${ViewName}/${field.FieldName}`;


            //                 switch (field.type.toLowerCase()) {
            //                     case "checkbox":
            //                         return new sap.m.CheckBox({
            //                             selected: `{${path}}`,
            //                             editable: field.Editable
            //                         });

            //                     case "combobox":
            //                         return new sap.m.ComboBox({
            //                             selectedKey: `{${path}}`,
            //                             editable: field.Editable,
            //                             width: "100%",
            //                             showSecondaryValues: true,
            //                             items: {
            //                                 path: `oGlobalModel>/${field.valueList}`,
            //                                 template: new sap.ui.core.ListItem({
            //                                     key: "{oGlobalModel>Value}",
            //                                     text: "{oGlobalModel>Value}",
            //                                     additionalText: "{oGlobalModel>Description}"
            //                                 })
            //                             }
            //                         });

            //                     case "number":
            //                         return new sap.m.Input({
            //                             value: `{${path}}`,
            //                             type: "Number",
            //                             editable: field.Editable,
            //                             width: "100%"
            //                         });

            //                     case "input":
            //                     default:
            //                         return new sap.m.Input({
            //                             value: `{${path}}`,
            //                             editable: field.Editable,
            //                             width: "100%"
            //                         });
            //                 }
            //             },

            //             _createDynamicSections(aApprovers) {

            //                 const OPL = this.byId("ObjectPageLayout");
            //                 const oDynamicModel = this.getView().getModel("dynamicModel");
            //                 const oData = oDynamicModel.getData();


            //                 aApprovers.forEach(approver => {

            //                     if (!oData[approver.ViewName]) {
            //                         oData[approver.ViewName] = {};
            //                     }

            //                     approver.to_fieldAttributes.results.forEach(field => {


            //                         if (field.type === "combobox") {
            //                             const mapped = FIELD_VALUELIST_MAPPING[field.FieldName];
            //                             if (mapped) {
            //                                 field.valueList = mapped;
            //                             } else {
            //                                 console.warn("Missing valueList for:", field.FieldName);
            //                             }
            //                         }


            //                         if (oData[approver.ViewName][field.FieldName] === undefined) {
            //                             if (field.type === "checkbox") {
            //                                 oData[approver.ViewName][field.FieldName] = false;
            //                             } else if (field.type === "number") {
            //                                 oData[approver.ViewName][field.FieldName] = 0;
            //                             } else {
            //                                 oData[approver.ViewName][field.FieldName] = "";
            //                             }
            //                         }

            //                     });

            //                 });

            //                 oDynamicModel.setData(oData);


            //                 const grouped = {};
            //                 aApprovers.forEach(item => {
            //                     if (!grouped[item.ViewName]) grouped[item.ViewName] = [];
            //                     grouped[item.ViewName].push(item);
            //                 });


            //                 Object.keys(grouped).forEach(ViewName => {

            //                     const section = new sap.uxap.ObjectPageSection({
            //                         title: ViewName
            //                     });
            //                      let sSubsecion, count = 1;
            //                     grouped[ViewName].forEach(sub => {

            //                         sSubsecion =  sub.ViewName + ' ' +count;
            //                           count = count + 1  ;
            //                         const subsec = new sap.uxap.ObjectPageSubSection({
            //                             title:  grouped[ViewName].length > 1 ? sSubsecion : sub.ViewName 
            //                         });

            //                         const form = new sap.ui.layout.form.SimpleForm({
            //                             editable: true,
            //                             layout: "ResponsiveGridLayout",
            //                             labelSpanXL: 4,
            //                             labelSpanL: 4,
            //                             labelSpanM: 4,
            //                             labelSpanS: 12,
            //                             columnsXL: 2,
            //                             columnsL: 2,
            //                             columnsM: 2
            //                         });

            //                         let counter = 0;

            //                         sub.to_fieldAttributes.results.forEach(field => {

            //                             if (!field.Visibility) return;

            //                             if (counter > 0 && counter % 5 === 0) {
            //                                 form.addContent(new sap.ui.core.Title({ text: "" }));
            //                             }

            //                             form.addContent(new sap.m.Label({
            //                                 text: field.Description
            //                             }));
            // // check the current View and make not editable

            //                             let sCurrentStep = this.getView().getModel("context").getData().CurrentStep;
            //                                const prefixStep = sCurrentStep.match(/[A-Za-z]+/)[0];
            //           if (prefixStep === 'W') {
            //             if(sub.ViewName =='QualityManagement'){
            //                                 field.Editable = false;
            //                             }

            //           }
            //           if (prefixStep === 'Q') {
            //             if(sub.ViewName !=='QualityManagement'){
            //                                 field.Editable = false;
            //                             }

            //           }


            //                             const control = this._createControlForField(field, sub.ViewName);
            //                             form.addContent(control);

            //                             counter++;
            //                         });

            //                         subsec.addBlock(form);
            //                         section.addSubSection(subsec);
            //                     });

            //                     OPL.addSection(section);
            //                 });

            //             },

            //             bindMaterialHeader: function (aMaterial) {
            //                 let oMaterialModel = new sap.ui.model.json.JSONModel({ list: aMaterial });
            //                 this.getView().setModel(oMaterialModel, "materialModel");
            //             },
            //             bindPlantData: function (aPlant) {
            //                 let oPlantModel = new sap.ui.model.json.JSONModel({ list: aPlant });
            //                 this.getView().setModel(oPlantModel, "plantModel");
            //             },
            //             bindStorageLocation: function (aSloc) {
            //                 let oSlocModel = new sap.ui.model.json.JSONModel({ list: aSloc });
            //                 this.getView().setModel(oSlocModel, "slocModel");
            //             },
            //             bindQualitymanagement: function (aPlant) {
            //                 let aQMan = [];
            //                 aPlant.forEach(iPlant => {
            //                     let objFromPlant = {
            //                         "WERKS": iPlant.WERKS,
            //                         MATNR: iPlant.mat_plant_MATNR,
            //                         DISMM: iPlant.DISMM,
            //                        mat_plant_ID: iPlant.mat_plant_ID,
            //                          QMPUR: iPlant.QMPUR,
            //                             KZDKZ: iPlant.KZDKZ,
            //                             PRFRQ: iPlant.PRFRQ,
            //                             SSQSS: iPlant.SSQSS,
            //                             QZGTP: iPlant.QZGTP
            //                                            }
            //                     // if (iPlant.to_QualityManagement.results.length > 0) {
            //                     //     // Merge both
            //                     //     const mergedQM = {
            //                     //         ...objFromPlant,
            //                     //         ...iPlant.to_QualityManagement.results[0]
            //                     //     };
            //                     //     aQMan.push(mergedQM);
            //                     // }
            //                     // else {
            //                     //     let objNoQM = {
            //                     //         MATNR: iPlant.mat_plant_MATNR,
            //                     //         WERKS: iPlant.WERKS,
            //                     //         DISMM: iPlant.DISMM,
            //                     //         parent_mat_plant_ID: iPlant.mat_plant_ID,
            //                     //         QMPUR: true,
            //                     //         KZDKZ: "",
            //                     //         PRFRQ: 0,
            //                     //         SSQSS: "",
            //                     //         QZGTP: ""
            //                     //     }
            //                         aQMan.push(objFromPlant);
            //                     // }

            //                 });
            //                 let oQmModel = new sap.ui.model.json.JSONModel({ list: aQMan });
            //                 this.getView().setModel(oQmModel, "qmModel");
            //                 this.getView().getModel("qmModel").refresh(true);
            //                 let oManifestModel = this.getOwnerComponent().getModel("ManifestModel");
            //                 oManifestModel.setProperty("/qmlist", aQMan);

            //                 // convert in simpleform object


            //               let oSelecteQm = oManifestModel.getProperty("/QualityManagement");
            //                 aQMan.forEach(iQm => {
            //                   oSelecteQm.KZDKZ = iQm.KZDKZ,
            //                   oSelecteQm.PRFRQ= iQm.PRFRQ,
            //                  oSelecteQm.QMPUR= iQm.QMPUR,
            //                    oSelecteQm.QZGTP= iQm.QZGTP,
            //                   oSelecteQm.SSQSS= iQm.SSQSS

            //                 });
            //                 oManifestModel.refresh(true);

            //             },
            //             bindWorkSchedule: function (aPlant) {
            //                 let aWS = [];

            //                 aPlant.forEach(iPlant => {

            //                     // let objFromPlant = {
            //                     //     WERKS: iPlant.WERKS,
            //                     //     MATNR: iPlant.mat_plant_MATNR,
            //                     //     parent_mat_plant_ID: iPlant.mat_plant_ID
            //                     // };

            //                     // if (iPlant.to_WorkScheduling.results.length > 0) {

            //                     //     const mergedWS = {
            //                     //         ...objFromPlant,
            //                     //         ...iPlant.to_WorkScheduling.results[0]
            //                     //     };

            //                     //     aWS.push(mergedWS);

            //                     // } else {
            //                         let objNoWS = {
            //                             MATNR: iPlant.mat_plant_MATNR,
            //                             WERKS: iPlant.WERKS,
            //                             mat_plant_ID: iPlant.mat_plant_ID,
            //                             BASMG: iPlant.BASMG,
            //                             BEARZ: iPlant.BEARZ,
            //                             DZEIT: iPlant.DZEIT,
            //                             FEVMARCWR: iPlant.FEVMARCWR,
            //                             FRTME: iPlant.FRTME,
            //                             RUEZT: iPlant.RUEZT,
            //                             SFCMARCWR: iPlant.SFCMARCWR,
            //                             TRANZ: iPlant.TRANZ,
            //                             UEETK: iPlant.UEETK,
            //                             UEETO: iPlant.UEETO,
            //                             UNETO: iPlant.UEETO
            //                         };

            //                         aWS.push(objNoWS);
            //                     // }
            //                 });

            //                 let oWSModel = new sap.ui.model.json.JSONModel({ list: aWS });
            //                 this.getView().setModel(oWSModel, "wsModel");
            //                 this.getView().getModel("wsModel").refresh(true)

            //                 let oManifestModel = this.getOwnerComponent().getModel("ManifestModel");
            //                 oManifestModel.setProperty("/wslist", aWS);
            //             //     this.applyEditability();
            //             }


        });
    }
);
