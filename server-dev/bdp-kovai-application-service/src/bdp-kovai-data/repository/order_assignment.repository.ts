import { IPaginationResult } from "@bd-framework/bdf-data";
import { OrderAssignment } from "../entity/order_assignment.entity";
import { CreateOrderAssignmentRequest, OrderAssignmentFilter, UpdateOrderAssignmentRequest } from "../model/order_assignment.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export class OrderAssignmentRepository extends KovaiBaseRepository<OrderAssignment> {
  constructor() {
    super(OrderAssignment, "order_assignment_id");
  }

  async CreateOrderAssignment(createReq: CreateOrderAssignmentRequest, user_id: string = undefined): Promise<OrderAssignment> {
    return await this.CreateEntity(createReq, user_id);
  }

  async UpdateOrderAssignment(updateReq: UpdateOrderAssignmentRequest, user_id: string = undefined): Promise<OrderAssignment> {
    return await this.UpdateEntity(updateReq.order_assignment_id, updateReq, user_id);
  }

  async DeleteOrderAssignment(order_assignment_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(order_assignment_id, user_id);
  }

  async GetOrderAssignmentById(order_assignment_id: string): Promise<OrderAssignment> {
    return await this.GetEntityById(order_assignment_id);
  }

  async SearchOrderAssignment(filter: OrderAssignmentFilter): Promise<IPaginationResult<OrderAssignment>> {
    return await this.SearchEntity(
      filter,
      [{ field: "order_assignment_id" }, { field: "mission_id" }, { field: "delivery_order_id" }, { field: "drone_id" }, { field: "trip_id" }, { field: "status" }],
      "assigned_tick DESC, created_at DESC"
    );
  }
}

// bde_kovai_data_resource_version: 1.0.0
