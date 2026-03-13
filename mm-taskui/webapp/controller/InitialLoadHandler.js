sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",

    "sap/ui/model/FilterOperator",
    "sap/ui/model/Filter",
    // "com/bosch/mmtaskui/controller/RuleHandler",
    "sap/m/Dialog",
    "sap/ui/layout/form/SimpleForm",
    "sap/m/Button",
    "sap/m/Label",
    "sap/m/Input",
    "sap/m/Text",
    "sap/m/MessageToast"
], function (JSONModel, MessageBox, FilterOperator, Filter, Dialog,
    SimpleForm,
    Button,
    Label, Input, Text, MessageToast) {
    'use strict';
    let oController;



    return {

        _loadValueList(oThat, type, targetProperty) {
            let oDataModel = oThat.getModel();
            let oGlobalModel = oThat.getModel("oGlobalModel");

            let filter = new Filter({
                path: "Fixed_Type",
                operator: FilterOperator.EQ,
                value1: type
            });

            oDataModel.read("/Value_List", {
                filters: [filter],
                success: oData => {
                    oGlobalModel.setProperty(targetProperty, oData.results);
                }
            });
        },
        _loadOdata(oThat) {
            let oGlobalModel = new JSONModel({});
            oThat.setModel(oGlobalModel, "oGlobalModel");

            this._loadValueList(oThat, "InspectionType", "/InspectionInd");
            this._loadValueList(oThat, "CertificateType", "/CertificateTypes");
            this._loadValueList(oThat, "QMControlKey", "/QMControlKeys");
            this._loadValueList(oThat, "ProductionSupervisor", "/ProductionSuper");
            this._loadValueList(oThat, "SchedulingProfile", "/SchedulingProfiles");
            this._loadValueList(oThat, "ProductionUnit", "/Units");
        },


        loadChangeRequestDetails: function (oThat) {
            let oContext = oThat.getModel("context");
            let sChangeReqId = oContext.getProperty("/changeReqNumber");

            let oODataModel = oThat.getModel();
            let oThatInitialLoad = this;
            oODataModel.read(`/Change_Request(${sChangeReqId})/Details`, {
                success: (oData) => {
                    let sObjectId = oData.results?.[0]?.Object_ID;
                    oThatInitialLoad.loadMaterialDetails(sObjectId, oThat, oThatInitialLoad);
                }
            });
        },
        loadMaterialDetails: function (sMatnr, oThat, oThatInitialLoad) {
            let oODataModel = oThat.getModel();
            let oContext = oThat.getModel("context");
            let sPlant = oContext.getProperty("/Plant");
            // let sPlant ='Y160';
            let idFilter = [];
            idFilter.push(new Filter("MATNR", FilterOperator.EQ, sMatnr));

            let filteredPlants;
            oODataModel.read("/Mara", {
                urlParameters: {
                    "$expand": "plant($expand=to_QualityManagement,to_Storage_Location,to_WorkScheduling),to_Description"
                },
                filters: idFilter,
                success: (oData) => {
                    oData = oData.results;
                    oThatInitialLoad.bindMaterialHeader(oData, oThat);
                    filteredPlants = oData[0].plant.results.filter(
                        p => p.WERKS === sPlant
                    );
                    oThatInitialLoad.bindPlantData(filteredPlants, oThat);
                    oThatInitialLoad.bindStorageLocation(filteredPlants[0].to_Storage_Location.results, oThat);
                    oThatInitialLoad.bindQualitymanagement(filteredPlants, oThat);
                    oThatInitialLoad.bindWorkSchedule(filteredPlants, oThat);

                    // let Werks = Plant;
                    let Mtart = oData[0].MTART;

                    oThatInitialLoad._loadApproverMatrix(oThat, sPlant, Mtart, oThatInitialLoad);
                },
                error: (oError) => {
                    console.log(oError);
                }
            });
        },

        _loadApproverMatrix: function (oThat, Werks, Mtart, oThatInitialLoad) {

            let oODataModel = oThat.getModel();

            let DataRecord;
            // let oThat = this;

            oODataModel.read("/SectionApproverMatrix", {
                urlParameters: {
                    "$expand": "to_Plant_Approver($expand=to_fieldAttributes)"
                },

                success: (oData) => {
                    DataRecord = oData.results;
                    const record = DataRecord.find(
                        x => x.WERKS === Werks
                    );
                    if (!record) {
                        MessageToast.show("No Approver Rules Found");
                        return;
                    }
                    let oManifestModel = oThat.getModel("ManifestModel");
                    oManifestModel.setProperty("/configData", DataRecord[0].to_Plant_Approver.results);


                    oThatInitialLoad._createDynamicSections(record.to_Plant_Approver.results, oThat, oThatInitialLoad);

                },
                error: (oError) => {
                    console.log(oError);
                }
            });



            // const record = MOCK_PAYLOAD.value.find(
            //     x => x.WERKS === Werks && x.MTART === Mtart
            // );


            // let oModel = this.getOwnerComponent().getModel();

            // oModel.read("/ApproverMatrix", {
            //     filters: [
            //         new Filter("WERKS", FilterOperator.EQ, werks),
            //         new Filter("MTART", FilterOperator.EQ, mtart)
            //     ],
            //     success: (oData) => {
            //         // oData.results is the incoming payload
            //         this._createDynamicSections(oData.results);
            //     },
            //     error: (err) => {
            //         console.error("Error loading approver matrix", err);
            //     }
            // });
        },
        _createControlForField: function (field, ViewName) {
            const path = `ManifestModel>/${ViewName}/${field.FieldName}`;


            switch (field.type.toLowerCase()) {
                case "checkbox":
                    return new sap.m.CheckBox({
                        selected: `{${path}}`,
                        editable: field.Editable
                    });

                case "combobox":
                    return new sap.m.ComboBox({
                        selectedKey: `{${path}}`,
                        editable: field.Editable,
                        width: "100%",
                        showSecondaryValues: true,
                        items: {
                            path: `oGlobalModel>/${field.valueList}`,
                            template: new sap.ui.core.ListItem({
                                key: "{oGlobalModel>Value}",
                                text: "{oGlobalModel>Value}",
                                additionalText: "{oGlobalModel>Description}"
                            })
                        }
                    });

                case "number":
                    return new sap.m.Input({
                        value: `{${path}}`,
                        type: "Number",
                        editable: field.Editable,
                        width: "100%"
                    });

                case "input":
                default:
                    return new sap.m.Input({
                        value: `{${path}}`,
                        editable: field.Editable,
                        width: "100%"
                    });
            }
        },

        _createDynamicSections(aApprovers, oThat, oThatInitialLoad) {
            const OPL = oThat.getRootControl().byId("ObjectPageLayout");

            const oDynamicModel = oThat.getModel("ManifestModel");
            const oData = oDynamicModel.getData();
            const FIELD_VALUELIST_MAPPING = {
                "PRFRQ": "InspectionInd",
                "QZGTP": "CertificateTypes",
                "SSQSS": "QMControlKeys",
                "FEVMARCWR": "ProductionSuper",
                "FRTME": "Units",
                "SFCMARCWR": "SchedulingProfiles"
            };



            aApprovers.forEach(approver => {

                if (!oData[approver.ViewName]) {
                    oData[approver.ViewName] = {};
                }

                approver.to_fieldAttributes.results.forEach(field => {


                    if (field.type === "combobox") {
                        const mapped = FIELD_VALUELIST_MAPPING[field.FieldName];
                        if (mapped) {
                            field.valueList = mapped;
                        } else {
                            console.warn("Missing valueList for:", field.FieldName);
                        }
                    }


                    if (oData[approver.ViewName][field.FieldName] === undefined) {
                        if (field.type === "checkbox") {
                            oData[approver.ViewName][field.FieldName] = false;
                        } else if (field.type === "number") {
                            oData[approver.ViewName][field.FieldName] = 0;
                        } else {
                            oData[approver.ViewName][field.FieldName] = "";
                        }
                    }

                });

            });

            oDynamicModel.setData(oData);


            const grouped = {};
            aApprovers.forEach(item => {
                if (!grouped[item.ViewName]) grouped[item.ViewName] = [];
                grouped[item.ViewName].push(item);
            });


            Object.keys(grouped).forEach(ViewName => {

                const section = new sap.uxap.ObjectPageSection({
                    title: ViewName
                });
                let sSubsecion, count = 1;
                grouped[ViewName].forEach(sub => {

                    sSubsecion = sub.ViewName + ' ' + count;
                    count = count + 1;
                    const subsec = new sap.uxap.ObjectPageSubSection({
                        title: grouped[ViewName].length > 1 ? sSubsecion : sub.ViewName
                    });

                    const form = new sap.ui.layout.form.SimpleForm({
                        editable: true,
                        layout: "ResponsiveGridLayout",
                        labelSpanXL: 4,
                        labelSpanL: 4,
                        labelSpanM: 4,
                        labelSpanS: 12,
                        columnsXL: 2,
                        columnsL: 2,
                        columnsM: 2
                    });

                    let counter = 0;

                    sub.to_fieldAttributes.results.forEach(field => {

                        if (!field.Visibility) return;

                        if (counter > 0 && counter % 5 === 0) {
                            form.addContent(new sap.ui.core.Title({ text: "" }));
                        }

                        form.addContent(new sap.m.Label({
                            text: field.Description
                        }));
                        // check the current View and make not editable

                        let sCurrentStep = oThat.getModel("context").getData().CurrentStep;
                        const prefixStep = sCurrentStep.match(/[A-Za-z]+/)[0];
                        if (prefixStep === 'M') {
                            if (sub.ViewName !== 'MRP_Planning') {
                                field.Editable = false;
                            }

                        }

                        if (prefixStep === 'W') {
                            if (sub.ViewName !== 'WorkScheduling') {
                                field.Editable = false;
                            }

                        }
                        if (prefixStep === 'Q') {
                            if (sub.ViewName !== 'QualityManagement') {
                                field.Editable = false;
                            }

                        }


                        const control = oThatInitialLoad._createControlForField(field, sub.ViewName);
                        form.addContent(control);

                        counter++;
                    });

                    subsec.addBlock(form);
                    section.addSubSection(subsec);
                });

                OPL.addSection(section);
            });

        },

        bindMaterialHeader: function (aMaterial, oThat) {
            let oMaterialModel = new sap.ui.model.json.JSONModel({ list: aMaterial });
            oThat.setModel(oMaterialModel, "materialModel");
        },
        bindPlantData: function (aPlant, oThat) {
            let oPlantModel = new sap.ui.model.json.JSONModel({ list: aPlant });
            oThat.setModel(oPlantModel, "plantModel");

            let oManifestModel = oThat.getModel("ManifestModel");
            oManifestModel.setProperty("/oMRPList", oPlantModel);
            let oMrp = oThat.getModel("plantModel").getData().list[0];

            oManifestModel.setProperty("/MRP_Planning", oMrp);
            oManifestModel.refresh(true);
        },
        bindStorageLocation: function (aSloc, oThat) {
            let oSlocModel = new sap.ui.model.json.JSONModel({ list: aSloc });
            oThat.setModel(oSlocModel, "slocModel");
        },
        bindQualitymanagement: function (aPlant, oThat) {
            let aQMan = [];
            aPlant.forEach(iPlant => {
                let objFromPlant = {
                    "WERKS": iPlant.WERKS,
                    MATNR: iPlant.mat_plant_MATNR,
                    DISMM: iPlant.DISMM,
                    mat_plant_ID: iPlant.mat_plant_ID,
                    QMPUR: iPlant.QMPUR,
                    KZDKZ: iPlant.KZDKZ,
                    PRFRQ: iPlant.PRFRQ,
                    SSQSS: iPlant.SSQSS,
                    QZGTP: iPlant.QZGTP
                }
                // if (iPlant.to_QualityManagement.results.length > 0) {
                //     // Merge both
                //     const mergedQM = {
                //         ...objFromPlant,
                //         ...iPlant.to_QualityManagement.results[0]
                //     };
                //     aQMan.push(mergedQM);
                // }
                // else {
                //     let objNoQM = {
                //         MATNR: iPlant.mat_plant_MATNR,
                //         WERKS: iPlant.WERKS,
                //         DISMM: iPlant.DISMM,
                //         parent_mat_plant_ID: iPlant.mat_plant_ID,
                //         QMPUR: true,
                //         KZDKZ: "",
                //         PRFRQ: 0,
                //         SSQSS: "",
                //         QZGTP: ""
                //     }
                aQMan.push(objFromPlant);
                // }

            });
            let oQmModel = new sap.ui.model.json.JSONModel({ list: aQMan });
            oThat.setModel(oQmModel, "qmModel");
            oThat.getModel("qmModel").refresh(true);
            let oManifestModel = oThat.getModel("ManifestModel");
            oManifestModel.setProperty("/qmlist", aQMan);

            // convert in simpleform object


            let oSelecteQm = oManifestModel.getProperty("/QualityManagement");
            aQMan.forEach(iQm => {
                oSelecteQm.KZDKZ = iQm.KZDKZ,
                    oSelecteQm.PRFRQ = iQm.PRFRQ,
                    oSelecteQm.QMPUR = iQm.QMPUR,
                    oSelecteQm.QZGTP = iQm.QZGTP,
                    oSelecteQm.SSQSS = iQm.SSQSS

            });
            oManifestModel.refresh(true);

        },
        bindWorkSchedule: function (aPlant, oThat) {
            let aWS = [];

            aPlant.forEach(iPlant => {

                // let objFromPlant = {
                //     WERKS: iPlant.WERKS,
                //     MATNR: iPlant.mat_plant_MATNR,
                //     parent_mat_plant_ID: iPlant.mat_plant_ID
                // };

                // if (iPlant.to_WorkScheduling.results.length > 0) {

                //     const mergedWS = {
                //         ...objFromPlant,
                //         ...iPlant.to_WorkScheduling.results[0]
                //     };

                //     aWS.push(mergedWS);

                // } else {
                let objNoWS = {
                    MATNR: iPlant.mat_plant_MATNR,
                    WERKS: iPlant.WERKS,
                    mat_plant_ID: iPlant.mat_plant_ID,
                    BASMG: iPlant.BASMG,
                    BEARZ: iPlant.BEARZ,
                    DZEIT: iPlant.DZEIT,
                    FEVMARCWR: iPlant.FEVMARCWR,
                    FRTME: iPlant.FRTME,
                    RUEZT: iPlant.RUEZT,
                    SFCMARCWR: iPlant.SFCMARCWR,
                    TRANZ: iPlant.TRANZ,
                    UEETK: iPlant.UEETK,
                    UEETO: iPlant.UEETO,
                    UNETO: iPlant.UEETO
                };

                aWS.push(objNoWS);
                // }
            });

            let oWSModel = new sap.ui.model.json.JSONModel({ list: aWS });
            oThat.setModel(oWSModel, "wsModel");
            oThat.getModel("wsModel").refresh(true)

            let oManifestModel = oThat.getModel("ManifestModel");
            oManifestModel.setProperty("/wslist", aWS);

            let oSelecteWm = oManifestModel.getProperty("/WorkScheduling");
                aWS.forEach(iQm => {
                    oSelecteWm.BASMG = iQm.BASMG,
                        oSelecteWm.BEARZ = iQm.BEARZ,
                        oSelecteWm.DZEIT = iQm.DZEIT,
                        oSelecteWm.FEVMARCWR = iQm.FEVMARCWR,
                        oSelecteWm.FRTME = iQm.FRTME,
                        oSelecteWm.RUEZT = iQm.RUEZT,
                        oSelecteWm.SFCMARCWR = iQm.SFCMARCWR,
                        oSelecteWm.TRANZ = iQm.TRANZ,
                        oSelecteWm.UEETK = iQm.UEETK,
                        oSelecteWm.UEETO = iQm.UEETO,
                        oSelecteWm.UNETO = iQm.UEETO

                
                  
                });
                oManifestModel.refresh(true);
            //     this.applyEditability();
        }
    }

});