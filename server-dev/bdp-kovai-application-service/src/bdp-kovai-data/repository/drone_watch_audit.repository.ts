import { IPaginationResult } from "@bd-framework/bdf-data";
import { DroneWatchAudit } from "../entity/drone_watch_audit.entity";
import { CreateDroneWatchAuditRequest, DroneWatchAuditFilter } from "../model/drone_watch_audit.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

/** Append-only log of every drone to drone watch call. No update or delete. */
export class DroneWatchAuditRepository extends KovaiBaseRepository<DroneWatchAudit> {
  constructor() {
    super(DroneWatchAudit, "drone_watch_audit_id");
  }

  async CreateDroneWatchAudit(createReq: CreateDroneWatchAuditRequest, user_id: string = undefined): Promise<DroneWatchAudit> {
    return await this.CreateEntity(createReq, user_id);
  }

  /** One tick's calls in a single batched insert. */
  async BulkCreateDroneWatchAudit(createReqs: CreateDroneWatchAuditRequest[], user_id: string = undefined): Promise<DroneWatchAudit[]> {
    return await this.CreateEntities(createReqs, user_id);
  }

  async GetDroneWatchAuditById(drone_watch_audit_id: string): Promise<DroneWatchAudit> {
    return await this.GetEntityById(drone_watch_audit_id);
  }

  async SearchDroneWatchAudit(filter: DroneWatchAuditFilter): Promise<IPaginationResult<DroneWatchAudit>> {
    return await this.SearchEntity(
      filter,
      [
        { field: "mission_id" },
        { field: "drone_id" },
        { field: "delivery_order_id" },
        { field: "stage" },
        { field: "verdict" },
        { field: "tick_from", column: "tick", op: "gte" },
        { field: "tick_to", column: "tick", op: "lte" },
      ],
      "tick DESC, created_at DESC"
    );
  }
}

// bde_kovai_data_resource_version: 1.0.0
