import { IPaginationResult } from "@bd-framework/bdf-data";
import { In } from "typeorm";
import { DroneStatus } from "../model/common.model";
import { Drone } from "../entity/drone.entity";
import { CreateDroneRequest, DroneFilter, UpdateDroneRequest } from "../model/drone.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export interface DroneStateUpdate {
  drone_id: string;
  battery_percent: number;
  pos_x: number;
  pos_y: number;
  status: DroneStatus;
  last_tick: number;
}

/** Audit log enabled: every battery, position and status change is kept. */
export class DroneRepository extends KovaiBaseRepository<Drone> {
  constructor() {
    super(Drone, "drone_id", true);
  }

  async CreateDrone(createReq: CreateDroneRequest, user_id: string = undefined): Promise<Drone> {
    return await this.CreateEntity(createReq, user_id);
  }

  async BulkCreateDrone(createReqs: CreateDroneRequest[], user_id: string = undefined): Promise<Drone[]> {
    return await this.CreateEntities(createReqs, user_id);
  }

  async UpdateDrone(updateReq: UpdateDroneRequest, user_id: string = undefined): Promise<Drone> {
    return await this.UpdateEntity(updateReq.drone_id, updateReq, user_id);
  }

  async DeleteDrone(drone_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(drone_id, user_id);
  }

  async GetDroneById(drone_id: string): Promise<Drone> {
    return await this.GetEntityById(drone_id);
  }

  async GetDroneByName(drone_name: string): Promise<Drone> {
    return await this.mRepository.findOne({ where: { drone_name: drone_name } });
  }

  async GetDronesByNames(drone_names: string[]): Promise<Drone[]> {
    if (drone_names.length === 0) {
      return [];
    }
    return await this.mRepository.find({ where: { drone_name: In(drone_names) } });
  }

  /** Every drone not deleted, oldest first. */
  async GetActiveDrones(): Promise<Drone[]> {
    return await this.mRepository.find({ where: { active: true } as any, order: { created_at: "ASC", drone_name: "ASC" } as any });
  }

  /** Puts drones back to a fresh start for a new mission: full battery, at the hub, idle. */
  async ResetDronesForMission(drones: Drone[], user_id: string = undefined): Promise<void> {
    await this.BulkUpdateDroneState(
      drones.map((d) => ({ drone_id: d.drone_id, battery_percent: 100, pos_x: 0, pos_y: 0, status: DroneStatus.Idle, last_tick: 0 })),
      user_id
    );
  }

  /**
   * Writes battery, position, status and tick for many drones in one statement.
   * A mission moves up to a hundred drones every tick; one update each would be a hundred round trips.
   * The audit log is trigger-based, so these changes are still recorded.
   */
  async BulkUpdateDroneState(rows: DroneStateUpdate[], user_id: string = undefined): Promise<void> {
    for (let start = 0; start < rows.length; start += 500) {
      const chunk = rows.slice(start, start + 500);
      // An undefined user id reaches the database as NULL, which keeps the row's current updated_by.
      const params: any[] = [user_id];
      const values = chunk.map((row) => {
        params.push(row.drone_id, row.battery_percent, row.pos_x, row.pos_y, row.status, row.last_tick);
        const n = params.length;
        return `($${n - 5}::uuid, $${n - 4}::float, $${n - 3}::float, $${n - 2}::float, $${n - 1}::varchar, $${n}::int)`;
      });
      await this.mRepository.query(
        `UPDATE ${this.mRepository.metadata.tablePath} AS d
            SET battery_percent = v.battery_percent, pos_x = v.pos_x, pos_y = v.pos_y, status = v.status, last_tick = v.last_tick,
                updated_at = now(), updated_by = COALESCE($1::uuid, d.updated_by), version = d.version + 1
           FROM (VALUES ${values.join(", ")}) AS v(drone_id, battery_percent, pos_x, pos_y, status, last_tick)
          WHERE d.drone_id = v.drone_id`,
        params
      );
    }
  }

  async SearchDrone(filter: DroneFilter): Promise<IPaginationResult<Drone>> {
    return await this.SearchEntity(filter, [{ field: "drone_id" }, { field: "drone_name", op: "ilike" }, { field: "drone_type" }, { field: "status" }], "drone_name ASC");
  }
}

// bde_kovai_data_resource_version: 1.0.0
