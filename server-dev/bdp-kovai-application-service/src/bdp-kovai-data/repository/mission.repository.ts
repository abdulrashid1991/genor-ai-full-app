import { MissionStatus } from "../model/common.model";
import { IPaginationResult } from "@bd-framework/bdf-data";
import { Mission } from "../entity/mission.entity";
import { CreateMissionRequest, MissionFilter, UpdateMissionRequest } from "../model/mission.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export class MissionRepository extends KovaiBaseRepository<Mission> {
  constructor() {
    super(Mission, "mission_id");
  }

  async CreateMission(createReq: CreateMissionRequest, user_id: string = undefined): Promise<Mission> {
    return await this.CreateEntity(createReq, user_id);
  }

  async UpdateMission(updateReq: UpdateMissionRequest, user_id: string = undefined): Promise<Mission> {
    return await this.UpdateEntity(updateReq.mission_id, updateReq, user_id);
  }

  async DeleteMission(mission_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(mission_id, user_id);
  }

  async GetMissionsByStatus(status: MissionStatus): Promise<Mission[]> {
    return await this.mRepository.find({ where: { status: status } });
  }

  async GetMissionById(mission_id: string): Promise<Mission> {
    return await this.GetEntityById(mission_id);
  }

  async SearchMission(filter: MissionFilter): Promise<IPaginationResult<Mission>> {
    return await this.SearchEntity(filter, [{ field: "mission_id" }, { field: "mission_name", op: "ilike" }, { field: "status" }]);
  }
}

// bde_kovai_data_resource_version: 1.0.0
