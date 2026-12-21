import { IPaginationResult } from "@bd-framework/bdf-data";
import { MissionOrder } from "../entity/mission_order.entity";
import { CreateMissionOrderRequest, MissionOrderFilter, UpdateMissionOrderRequest } from "../model/mission_order.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export class MissionOrderRepository extends KovaiBaseRepository<MissionOrder> {
  constructor() {
    super(MissionOrder, "mission_order_id");
  }

  async CreateMissionOrder(createReq: CreateMissionOrderRequest, user_id: string = undefined): Promise<MissionOrder> {
    return await this.CreateEntity(createReq, user_id);
  }

  async UpdateMissionOrder(updateReq: UpdateMissionOrderRequest, user_id: string = undefined): Promise<MissionOrder> {
    return await this.UpdateEntity(updateReq.mission_order_id, updateReq, user_id);
  }

  async DeleteMissionOrder(mission_order_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(mission_order_id, user_id);
  }

  async GetMissionOrderById(mission_order_id: string): Promise<MissionOrder> {
    return await this.GetEntityById(mission_order_id);
  }

  async GetMissionOrder(mission_id: string, delivery_order_id: string): Promise<MissionOrder> {
    return await this.mRepository.findOne({ where: { mission_id: mission_id, delivery_order_id: delivery_order_id } });
  }

  async GetMissionOrdersByMission(mission_id: string): Promise<MissionOrder[]> {
    return await this.mRepository.find({ where: { mission_id: mission_id, active: true } });
  }

  async BulkCreateMissionOrder(createReqs: CreateMissionOrderRequest[], user_id: string = undefined): Promise<MissionOrder[]> {
    return await this.CreateEntities(createReqs, user_id);
  }

  /** Highest priority first: the order manager takes the top row. */
  async SearchMissionOrder(filter: MissionOrderFilter): Promise<IPaginationResult<MissionOrder>> {
    return await this.SearchEntity(
      filter,
      [{ field: "mission_order_id" }, { field: "mission_id" }, { field: "delivery_order_id" }, { field: "drone_id" }, { field: "deliverable" }],
      "priority_score DESC, created_at ASC"
    );
  }
}

// bde_kovai_data_resource_version: 1.0.0
