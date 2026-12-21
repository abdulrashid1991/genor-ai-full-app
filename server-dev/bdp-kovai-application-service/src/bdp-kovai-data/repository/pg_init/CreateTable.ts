import { Utils } from "@bd-framework/bdf-core";
import { BDFConnectionHelper } from "@bd-framework/bdf-data";
import * as dotenv from "dotenv";
import { KovaiDataConfig } from "../../../config/data.config";
import { DroneRepository } from "../drone.repository";
import { DeliveryOrderRepository } from "../delivery_order.repository";
import { MissionRepository } from "../mission.repository";
import { MissionOrderRepository } from "../mission_order.repository";
import { OrderAssignmentRepository } from "../order_assignment.repository";
import { TripRepository } from "../trip.repository";
import { DroneWatchAuditRepository } from "../drone_watch_audit.repository";
import { OrderRuleRepository } from "../order_rule.repository";
import { DroneRuleRepository } from "../drone_rule.repository";

/** Synchronises the schema, then runs each repository's InitTable (which turns on the audit log for drone and delivery_order). */
async function CreateTables() {
  try {
    if (Utils.IsNullOrEmpty(process.env.ENV)) {
      console.warn("[CreateTables] ENV not set");
    } else {
      console.log(`[CreateTables] Loading .env.${process.env.ENV}`);
      dotenv.config({ path: `./.env.${process.env.ENV}` });
    }
    console.log(`[CreateTables] Target database: ${process.env.DB_MAIN_DATABASE}`);

    const dataConfig = new KovaiDataConfig(false);
    await BDFConnectionHelper.Instance().SynchronizeDB(dataConfig, false);
    console.log("[CreateTables] Schema synchronised");

    const repositories: [string, { InitTable(): Promise<any> }][] = [
      ["drone", new DroneRepository()],
      ["delivery_order", new DeliveryOrderRepository()],
      ["mission", new MissionRepository()],
      ["mission_order", new MissionOrderRepository()],
      ["order_assignment", new OrderAssignmentRepository()],
      ["trip", new TripRepository()],
      ["drone_watch_audit", new DroneWatchAuditRepository()],
      ["order_rule", new OrderRuleRepository()],
      ["drone_rule", new DroneRuleRepository()],
    ];
    for (const [table, repository] of repositories) {
      await repository.InitTable();
      console.log(`[CreateTables] ${table} initialised`);
    }
    console.log("[CreateTables] Done");
    process.exit(0);
  } catch (error) {
    console.error(`[CreateTables]-[ERROR] ${error instanceof Error ? error.stack : error}`);
    process.exit(1);
  }
}

export default CreateTables();
