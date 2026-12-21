import { IPaginationResult } from "@bd-framework/bdf-data";
import { OrderRule } from "../entity/order_rule.entity";
import { CreateOrderRuleRequest, OrderRuleFilter, UpdateOrderRuleRequest } from "../model/order_rule.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export class OrderRuleRepository extends KovaiBaseRepository<OrderRule> {
  constructor() {
    super(OrderRule, "order_rule_id");
  }

  async CreateOrderRule(createReq: CreateOrderRuleRequest, user_id: string = undefined): Promise<OrderRule> {
    return await this.CreateEntity(createReq, user_id);
  }

  async UpdateOrderRule(updateReq: UpdateOrderRuleRequest, user_id: string = undefined): Promise<OrderRule> {
    return await this.UpdateEntity(updateReq.order_rule_id, updateReq, user_id);
  }

  async DeleteOrderRule(order_rule_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(order_rule_id, user_id);
  }

  async GetOrderRuleById(order_rule_id: string): Promise<OrderRule> {
    return await this.GetEntityById(order_rule_id);
  }

  async GetOrderRuleByCode(rule_code: string): Promise<OrderRule> {
    return await this.mRepository.findOne({ where: { rule_code: rule_code } });
  }

  /** Active and enabled rules, in sort order: what the order engine runs. */
  async GetEnabledOrderRules(): Promise<OrderRule[]> {
    return await this.mRepository.find({ where: { active: true, enabled: true }, order: { sort_order: "ASC" } });
  }

  async SearchOrderRule(filter: OrderRuleFilter): Promise<IPaginationResult<OrderRule>> {
    return await this.SearchEntity(
      filter,
      [{ field: "rule_code" }, { field: "rule_kind" }, { field: "category" }, { field: "drone_type" }, { field: "enabled" }],
      "sort_order ASC"
    );
  }
}

// bde_kovai_data_resource_version: 1.0.0
