sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "com/bosch/mmtaskui/model/models",
    "com/bosch/mmtaskui/controller/RuleHandler",
    "com/bosch/mmtaskui/controller/OdataCallHandler",
    "com/bosch/mmtaskui/controller/InitialLoadHandler",
    "sap/m/MessageBox",
  ],
  function (UIComponent, Device, models, RuleHandler, OdataCallHandler, InitialLoadHandler, MessageBox) {
    "use strict";

    return UIComponent.extend(
      "com.bosch.mmtaskui.Component",
      {
        metadata: {
          manifest: "json",
        },

        /**
         * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
         * @public
         * @override
         */
        init: function () {
          // call the base component's init function
          UIComponent.prototype.init.apply(this, arguments);

          // enable routing
          this.getRouter().initialize();

          // set the device model
          this.setModel(models.createDeviceModel(), "device");

          this.setTaskModels();

          this.getInboxAPI().addAction(
            {
              action: "APPROVE",
              label: "Approve",
              type: "accept", // (Optional property) Define for positive appearance
            },
            function () {
              this.completeTask(true, "approve");
            },
            this
          );

          this.getInboxAPI().addAction(
            {
              action: "REJECT",
              label: "Reject",
              type: "reject", // (Optional property) Define for negative appearance
            },
            function () {
              let oThat = this;
              MessageBox.warning("Are you sure to reject the Change Request?.", {
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                  if (sAction == "OK") {
                    oThat.completeTask(false, "reject");
                  } else {
                    sap.m.MessageToast.show("Action is canceled.")
                  }
                }
              });

            },
            this
          );
        },

        setTaskModels: function () {
          // set the task model
          var startupParameters = this.getComponentData().startupParameters;
          this.setModel(startupParameters.taskModel, "task");

          // set the task context model
          var taskContextModel = new sap.ui.model.json.JSONModel(
            this._getTaskInstancesBaseURL() + "/context"
          );
          var othat = this;
          taskContextModel.attachRequestCompleted(function () {
            sap.ui.getCore().getEventBus().publish("Context", "Loaded");
            InitialLoadHandler._loadOdata(othat);
            InitialLoadHandler.loadChangeRequestDetails(othat);
          });


          this.setModel(taskContextModel, "context");
        },

        _getTaskInstancesBaseURL: function () {
          return (
            this._getWorkflowRuntimeBaseURL() +
            "/task-instances/" +
            this.getTaskInstanceID()
          );
        },

        _getWorkflowRuntimeBaseURL: function () {
          var appId = this.getManifestEntry("/sap.app/id");
          var appPath = appId.replaceAll(".", "/");
          var appModulePath = jQuery.sap.getModulePath(appPath);

          return appModulePath + "/bpmworkflowruntime/v1";
        },

        getTaskInstanceID: function () {
          return this.getModel("task").getData().InstanceID;
        },

        getInboxAPI: function () {
          var startupParameters = this.getComponentData().startupParameters;
          return startupParameters.inboxAPI;
        },

        completeTask: async function (approvalStatus, outcomeId) {
          let sValid = await this._getCurrentStep();
          if (sValid) {

            this.getModel("context").setProperty("/approved", approvalStatus);
            this._patchTaskInstance(outcomeId);
            this._refreshTaskList();
          }

        },
        _getCurrentStep: async function () {
          // let oView = this.getRootControl();
          // let oWizard = oView.byId("CreateProductWizard");
          // let sCurrentStep = oWizard.getCurrentStep().replace("__component1---App--","");
          // Retrieve the current context data from the "context" model
          let oContextData = this.getModel("context").getData();
          let sCurrentStep = oContextData.CurrentStep;
          let sChangeReqId = oContextData.changeReqNumber;
          let sRequest_Status, sApproverID;
          let oDataModel = this.getModel();
          let oManifestModel = this.getModel("ManifestModel");
          let sValid = false;
          let oNextAppData = await this.getNextApprover(sCurrentStep, oManifestModel.getProperty("/configData"));


          const prefixStep = sCurrentStep.match(/[A-Za-z]+/)[0];
          if (prefixStep === 'M') {
            let oMRPList = oManifestModel.getProperty("/oMRPList");
            sValid = await RuleHandler.onValidateRules(this.getModel("context"), this);
            if (sValid) {

              let sPayload = {
                Overall_status: sCurrentStep + " Approved"
              }
              await OdataCallHandler._UpdateMRPPlanning(oDataModel, oMRPList);
              await OdataCallHandler._UpdateChangeRequestStatus(oDataModel, sChangeReqId, sPayload);
            }


          }
          if (prefixStep === 'Q') {
            let aQMList = oManifestModel.getProperty("/qmlist");
            let oSelecteQm = oManifestModel.getProperty("/QualityManagement");
            aQMList.forEach(iQm => {
              iQm.KZDKZ = oSelecteQm.KZDKZ,
                iQm.PRFRQ = oSelecteQm.PRFRQ,
                iQm.QMPUR = oSelecteQm.QMPUR,
                iQm.QZGTP = oSelecteQm.QZGTP,
                iQm.SSQSS = oSelecteQm.SSQSS

            });

            sValid = await RuleHandler.onValidateRules(this.getModel("context"), this);
            if (sValid) {

              let sPayload = {
                Overall_status: sCurrentStep + " Approved"
              }
              await OdataCallHandler._UpdateQualityManage(oDataModel, aQMList[0]);
              await OdataCallHandler._UpdateChangeRequestStatus(oDataModel, sChangeReqId, sPayload);
            }

          }
          else if (prefixStep === "W") {
            sValid = true;


            if (sValid) {
              let aWSList = oManifestModel.getProperty("/wslist");
              let oSelecteWS = oManifestModel.getProperty("/WorkScheduling");
              aWSList.forEach(iWs => {
                iWs.BASMG = oSelecteWS.BASMG || 0,
                  iWs.BEARZ = oSelecteWS.BASMG || 0,
                  iWs.DZEIT = oSelecteWS.DZEIT || 0,
                  iWs.FEVMARCWR = oSelecteWS.FEVMARCWR || "",
                  iWs.FRTME = oSelecteWS.FRTME || "",
                  iWs.RUEZT = oSelecteWS.RUEZT || 0,
                  iWs.SFCMARCWR = oSelecteWS.SFCMARCWR || "",
                  iWs.TRANZ = oSelecteWS.TRANZ || 0,
                  iWs.UEETK = oSelecteWS.UEETK || "",
                  iWs.UEETO = oSelecteWS.UEETO || 0,
                  iWs.UNETO = oSelecteWS.UNETO || 0



              });
              let sPayload = {
                Overall_status: "Approved"
              }
              await OdataCallHandler._UpdateWorkShedule(oDataModel, aWSList[0]);
              await OdataCallHandler._fnTriggerReplicateCall(oDataModel, aWSList);
              await OdataCallHandler._UpdateChangeRequestStatus(oDataModel, sChangeReqId, sPayload);
              this.getModel("context").setProperty("/Request_Status", sRequest_Status);
            }
          }

          if (sValid && !oNextAppData.completed) {

            sRequest_Status = sCurrentStep + " Approved";
            sCurrentStep = oNextAppData.nextView;
            sApproverID = oNextAppData.approverID;

            this.getModel("context").setProperty("/CurrentStep", sCurrentStep);
            this.getModel("context").setProperty("/Request_Status", sRequest_Status);
            this.getModel("context").setProperty("/ApproverID", sApproverID)
          };
          if (sValid && oNextAppData.completed) {
            sCurrentStep = "AllApproved";
            sRequest_Status = "AllApproved";
            this.getModel("context").setProperty("/CurrentStep", sCurrentStep);
            this.getModel("context").setProperty("/Request_Status", sRequest_Status);
          }
          return sValid;

        },
        getNextApprover(currentView, configData) {

          // Extract prefix (letters) and number
          const prefix = currentView.match(/[A-Za-z]+/)[0];
          const number = parseInt(currentView.match(/\d+/)[0], 10);

          const nextView = prefix + (number + 1);

          // Check if nextView exists → next approver
          const next = configData.find(item => item.View === nextView);
          if (next) {
            return {
              completed: false,
              nextView: nextView,
              approverID: next.ApproverID,
              approverName: next.ApproverName

            };
          }

          // If nextView for same prefix doesn't exist → try next prefix
          const allViews = configData.map(v => v.View);

          // Extract all prefixes available in config (Q, W, A, etc.)
          const prefixes = [...new Set(allViews.map(v => v.match(/[A-Za-z]+/)[0]))];

          // Current prefix index
          const currentIndex = prefixes.indexOf(prefix);

          // If no next prefix → final approver
          if (currentIndex === -1 || currentIndex === prefixes.length - 1) {
            return { completed: true };
          }

          // Next prefix
          const nextPrefix = prefixes[currentIndex + 1];

          // Get first number for next prefix e.g., W1, A1
          const nextPrefixViews = configData
            .filter(item => item.View.startsWith(nextPrefix))
            .map(item => ({
              view: item.View,
              num: parseInt(item.View.replace(nextPrefix, ""), 10)
            }))
            .sort((a, b) => a.num - b.num);

          const firstView = nextPrefixViews.length > 0 ? nextPrefixViews[0].view : null;

          if (!firstView) {
            return { completed: true };
          }

          // Return next approver of next prefix
          const nextPrefixData = configData.find(item => item.View === firstView);
          return {
            completed: false,
            nextView: firstView,
            approverID: nextPrefixData.ApproverID,
            approverName: nextPrefixData.ApproverName
          };
        },


        _patchTaskInstance: function (outcomeId) {
          var data = {
            status: "COMPLETED",
            context: this.getModel("context").getData(),
            decision: outcomeId
          };

          jQuery.ajax({
            url: this._getTaskInstancesBaseURL(),
            method: "PATCH",
            contentType: "application/json",
            async: false,
            data: JSON.stringify(data),
            headers: {
              "X-CSRF-Token": this._fetchToken(),
            },
          });
        },

        _fetchToken: function () {
          var fetchedToken;

          jQuery.ajax({
            url: this._getWorkflowRuntimeBaseURL() + "/xsrf-token",
            method: "GET",
            async: false,
            headers: {
              "X-CSRF-Token": "Fetch",
            },
            success(result, xhr, data) {
              fetchedToken = data.getResponseHeader("X-CSRF-Token");
            },
          });
          return fetchedToken;
        },

        _refreshTaskList: function () {
          this.getInboxAPI().updateTask("NA", this.getTaskInstanceID());
        },
      }
    );
  }
);
