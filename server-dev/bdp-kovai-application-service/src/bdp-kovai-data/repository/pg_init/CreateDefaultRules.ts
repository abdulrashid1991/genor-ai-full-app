import { Utils } from "@bd-framework/bdf-core";
import { BDFConnectionHelper } from "@bd-framework/bdf-data";
import * as dotenv from "dotenv";
import { KovaiDataConfig } from "../../../config/data.config";
import { OrderRuleRepository } from "../order_rule.repository";
import { DroneRuleRepository } from "../drone_rule.repository";
import { DEFAULT_DRONE_RULES, DEFAULT_ORDER_RULES } from "./default_rules.data";

/**
 * Inserts the default order and drone rules. A rule whose rule_code is already stored is left as it is, so edits made since are kept.
 * With --reset (npm run reset-default-rules) a stored rule is set back to its default values and switched on.
 */
async function CreateDefaultRules() {
  try {
    if (!Utils.IsNullOrEmpty(process.env.ENV)) {
      dotenv.config({ path: `./.env.${process.env.ENV}` });
    }
    // The config must exist before the connection helper is first used: the helper reads it when it is created.
    const dataConfig = new KovaiDataConfig(false);
    await BDFConnectionHelper.Instance().CreateConnection(dataConfig, false);

    const orderRules = new OrderRuleRepository();
    const reset = process.argv.includes("--reset");
    let created = 0;
    let updated = 0;
    for (const rule of DEFAULT_ORDER_RULES) {
      const stored = await orderRules.GetOrderRuleByCode(rule.rule_code);
      if (Utils.IsNull(stored)) {
        await orderRules.CreateOrderRule(rule);
        created++;
      } else if (reset) {
        const { rule_code, rule_kind, ...values } = rule;
        await orderRules.UpdateOrderRule({ order_rule_id: stored.order_rule_id, ...values, enabled: true } as any);
        updated++;
      }
    }
    console.log(`[CreateDefaultRules] Order rules: ${created} created, ${updated} reset to default, ${DEFAULT_ORDER_RULES.length - created - updated} left as stored`);

    const droneRules = new DroneRuleRepository();
    created = 0;
    updated = 0;
    for (const rule of DEFAULT_DRONE_RULES) {
      const stored = await droneRules.GetDroneRuleByCode(rule.rule_code);
      if (Utils.IsNull(stored)) {
        await droneRules.CreateDroneRule(rule);
        created++;
      } else if (reset) {
        const { rule_code, ...values } = rule;
        // A default with no threshold clears a stored one.
        // tslint:disable-next-line:no-null-keyword
        await droneRules.UpdateDroneRule({ drone_rule_id: stored.drone_rule_id, ...values, threshold: rule.threshold ?? null, enabled: true } as any);
        updated++;
      }
    }
    console.log(`[CreateDefaultRules] Drone rules: ${created} created, ${updated} reset to default, ${DEFAULT_DRONE_RULES.length - created - updated} left as stored`);
    process.exit(0);
  } catch (error) {
    console.error(`[CreateDefaultRules]-[ERROR] ${error instanceof Error ? error.stack : error}`);
    process.exit(1);
  }
}

export default CreateDefaultRules();
