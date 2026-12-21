import { IPaginationResult } from "@bd-framework/bdf-data";
import { DroneRule } from "../entity/drone_rule.entity";
import { CreateDroneRuleRequest, DroneRuleFilter, UpdateDroneRuleRequest } from "../model/drone_rule.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export class DroneRuleRepository extends KovaiBaseRepository<DroneRule> {
  constructor() {
    super(DroneRule, "drone_rule_id");
  }

  async CreateDroneRule(createReq: CreateDroneRuleRequest, user_id: string = undefined): Promise<DroneRule> {
    return await this.CreateEntity(createReq, user_id);
  }

  async UpdateDroneRule(updateReq: UpdateDroneRuleRequest, user_id: string = undefined): Promise<DroneRule> {
    return await this.UpdateEntity(updateReq.drone_rule_id, updateReq, user_id);
  }

  async DeleteDroneRule(drone_rule_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(drone_rule_id, user_id);
  }

  async GetDroneRuleById(drone_rule_id: string): Promise<DroneRule> {
    return await this.GetEntityById(drone_rule_id);
  }

  async GetDroneRuleByCode(rule_code: string): Promise<DroneRule> {
    return await this.mRepository.findOne({ where: { rule_code: rule_code } });
  }

  /** Active and enabled rules, in sort order: what drone watch runs. */
  async GetEnabledDroneRules(): Promise<DroneRule[]> {
    return await this.mRepository.find({ where: { active: true, enabled: true }, order: { sort_order: "ASC" } });
  }

  async SearchDroneRule(filter: DroneRuleFilter): Promise<IPaginationResult<DroneRule>> {
    return await this.SearchEntity(
      filter,
      [{ field: "rule_code" }, { field: "stage" }, { field: "mandatory" }, { field: "drone_type" }, { field: "enabled" }],
      "sort_order ASC"
    );
  }
}

// bde_kovai_data_resource_version: 1.0.0
