sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
], function (JSONModel, MessageBox) {
    'use strict';
    let oController;
    return {
        _UpdateMRPPlanning:function(oModel, oMRPList){
            oMRPList = oMRPList.getData().list[0];
            const oPayload = {
                ip_mrpPlanning:[{
                mat_plant_ID: oMRPList.mat_plant_ID,
                mat_plant_MATNR: oMRPList.mat_plant_MATNR,
                WERKS: oMRPList.WERKS,
                DGRMRPPP: oMRPList.DGRMRPPP,
                DISMM: oMRPList.DISMM,
                DISPR: oMRPList.DISPR
            }]
        };

             return new Promise((resolve, reject) => {
                
             
                const sPath = "/updateMRPPlanning";
                oModel.create(
                    sPath,
                    oPayload,
                    {
                        method: "POST",
                        success: () => {
                        console.log("MRP Planning updated on Plant");
                            resolve();    
                        },
                        error: (err) => {
                            console.error(err);
                            reject(err);  
                        }

                    });

            });
        },
        _UpdateQualityManage: function (oModel, oQMList) {

            const oPayload = {
                ip_qualityMng: [{
                    mat_plant_ID: oQMList.mat_plant_ID,
                    mat_plant_MATNR: oQMList.MATNR,
                    WERKS: oQMList.WERKS,
                     QMPUR: oQMList.QMPUR,
                    KZDKZ: oQMList.KZDKZ,
                    PRFRQ: Number(oQMList.PRFRQ),
                    QZGTP: oQMList.QZGTP,
                    SSQSS: oQMList.SSQSS,
                    MATQGR: oQMList.MATQGR,
                    QMSUP: oQMList.QMSUP
                }]

            };
 

            return new Promise((resolve, reject) => {
                
             
                const sPath = "/updateQualityMgmt";
                oModel.create(
                    sPath,
                    oPayload,
                    {
                        method: "POST",
                        success: () => {
                        console.log("Quality Management updated on Plant");
                            resolve();    
                        },
                        error: (err) => {
                            console.error(err);
                            reject(err);  
                        }

                    });

            });
        },

        _UpdateChangeRequestStatus: function (oModel,sChangeReqId, payload) {
            return new Promise((resolve, reject) => {

              

                oModel.update(
                    `/Change_Request(${sChangeReqId})`,
                    payload,
                    {
                        merge: true,
                        success: () => {
                            console.log("CR status updated");
                            resolve();
                        },
                        error: (err) => {
                            console.error(err);
                            reject(err);
                        }
                    }
                );
            });
        },
         _UpdateWorkShedule: function (oModel, oQMList) {

            const oPayload = {
                ip_wrkSchedule: [{
                    mat_plant_ID: oQMList.mat_plant_ID,
                    mat_plant_MATNR: oQMList.MATNR,
                    WERKS: oQMList.WERKS,
                    BASMG: Number(oQMList.BASMG),
                            BEARZ: Number(oQMList.BEARZ),
                            DZEIT: Number(oQMList.DZEIT),
                            FEVMARCWR: oQMList.FEVMARCWR,
                            FRTME: oQMList.FRTME,
                            RUEZT: Number(oQMList.RUEZT),
                            SFCMARCWR: oQMList.SFCMARCWR,
                            TRANZ: Number(oQMList.TRANZ),
                            UEETK: oQMList.UEETK,
                            UEETO: Number(oQMList.UEETO),
                            UNETO: Number(oQMList.UNETO)
                }]

            };

            return new Promise((resolve, reject) => {
               
                const sPath = "/updateWorkSchedule";
                oModel.create(
                    sPath,
                    oPayload,
                    {
                        method: "POST",
                        success: () => {
                            console.log("WS updated");
                            resolve();    
                        },
                        error: (err) => {
                            console.error(err);
                            reject(err);  
                        }
                    }
                );
            });
        },

        _fnTriggerReplicateCall: function (oModel, oWSlist) {

            const oPayload = {
                ipMatnrs: oWSlist.map(context => context.MATNR),
                ipMode : "My Inbox App",
                ipSystem : "OnPremise"

            };

            return new Promise((resolve, reject) => {
               
                const sPath = "/triggerMaterialJob";
                oModel.create(
                    sPath,
                    oPayload,
                    {
                        method: "POST",
                        success: () => {
                            console.log("WS updated");
                            resolve();    
                        },
                        error: (err) => {
                            console.error(err);
                            reject(err);  
                        }
                    }
                );
            });
        }

    }
});