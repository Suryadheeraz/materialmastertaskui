sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
], function (JSONModel, MessageBox) {
    'use strict';
    let oController;
    return {

        onValidateRules: async function (oContextData, oThat) {
            const oModel = oThat.getModel(); // ODataModel
            let sError;
            let isValid = true;
            let hasRule = false;
            try {
                //  Read all Rule Headers
                const aRuleHeaders = await this._readEntitySet(oModel, "/RulesHeader", {
                    $filter: "ruleType eq 'Validation' and tableEntity eq 'QualityManagement'"
                });

                for (const oRuleHeader of aRuleHeaders) {
                    //  Read corresponding Rule Line Items
                    hasRule = true;
                    const aLineItems = await this._readEntitySet(oModel, "/RuleLineItems", {
                        $filter: `ruleHeader_ID eq '${oRuleHeader.ID}'`
                    });

                    //  Build condition expression
                    let aConditions = [];
                    for (const oRule of aLineItems) {
                        const {
                            modelTable, modelTableField,
                            operator, modelTableFieldValue,
                            errorMessage, defaultValue
                        } = oRule;

                        let fieldValue = null;
                        sError = errorMessage;

                        // replace CAPM draft logic — get from BPA Task UI context
                        if (modelTable === "MARA") {
                            fieldValue = "YFRT";
                        }

                        if (fieldValue !== undefined && fieldValue !== null) {
                            let cond = `('${fieldValue}' == '${modelTableFieldValue}')`;
                            if (operator && (operator === "OR" || operator === "AND")) {
                                cond += ` ${operator}`;
                            }
                            aConditions.push(cond);
                        }
                    }

                    // Join & convert logical operators
                    let sCondition = aConditions.join(" ")
                        .replace(/ OR /g, " || ")
                        .replace(/ AND /g, " && ");

                    //  Evaluate condition
                    let bConditionMet = false;
                    try {
                        bConditionMet = eval(sCondition);
                    } catch (err) {
                        // Log.error("Error evaluating condition: " + err.message);
                    }

                    //  Validate based on isMandatory
                    if (bConditionMet) {
                       const targetValue = oThat.getModel("ManifestModel").getData().qmlist[0][oRuleHeader.targetField];
                        const defaultValue = oRuleHeader.defaultValue;
                        // const errorMess = errorMessage;

                        if (oRuleHeader.isMandatory === true) {
                            if (targetValue === null || targetValue === undefined || targetValue === "") {
                                MessageBox.error(sError || "Mandatory field missing.");
                                isValid = false;
                                break;
                            }
                        } else {
                            const aDefaults = (defaultValue && defaultValue.includes(",")) ?
                                defaultValue.split(",").map(v => v.trim()) : [defaultValue];

                            if (!aDefaults.includes(String(targetValue))) {
                                MessageBox.error(sError || "Validation failed.");
                                isValid = false;
                                break;
                            }
                        }
                    }
                }

                if (isValid && hasRule) {
                    MessageBox.success("Validation passed successfully.");
                }



            } catch (err) {
                // Log.error("Validation error: " + err.message);
                MessageBox.error("An unexpected error occurred during validation.");
                isValid = false;
            }
            return isValid;
        },

        _readEntitySet: function (oModel, sPath, mParams) {
            return new Promise((resolve, reject) => {
                oModel.read(sPath, {
                    urlParameters: mParams,
                    success: (oData) => resolve(oData.results || []),
                    error: reject
                });
            });
        }
    };
});