import { IPaginationResult } from "@bd-framework/bdf-data";
import { In } from "typeorm";
import { DeliveryOrder } from "../entity/delivery_order.entity";
import { DeliveryOrderStatus } from "../model/common.model";
import { CreateDeliveryOrderRequest, DeliveryOrderFilter, UpdateDeliveryOrderRequest } from "../model/delivery_order.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

/** The timestamp column stamped when an order moves into each status. */
const STATUS_TIMESTAMP: Partial<Record<DeliveryOrderStatus, keyof DeliveryOrder>> = {
  [DeliveryOrderStatus.Dispatched]: "dispatched_at",
  [DeliveryOrderStatus.InFlight]: "in_flight_at",
  [DeliveryOrderStatus.Returned]: "returned_at",
  [DeliveryOrderStatus.Completed]: "completed_at",
  [DeliveryOrderStatus.Rejected]: "rejected_at",
};

/** Audit log enabled: every status change is kept. */
export class DeliveryOrderRepository extends KovaiBaseRepository<DeliveryOrder> {
  constructor() {
    super(DeliveryOrder, "delivery_order_id", true);
  }

  async CreateDeliveryOrder(createReq: CreateDeliveryOrderRequest, user_id: string = undefined): Promise<DeliveryOrder> {
    return await this.CreateEntity({ ...createReq, received_at: createReq.received_at || new Date() }, user_id);
  }

  async BulkCreateDeliveryOrder(createReqs: CreateDeliveryOrderRequest[], user_id: string = undefined): Promise<DeliveryOrder[]> {
    return await this.CreateEntities(
      createReqs.map((createReq) => ({ ...createReq, received_at: createReq.received_at || new Date() })),
      user_id
    );
  }

  /** A status change also stamps that status's timestamp. Sending the status the order already has stamps nothing. */
  async UpdateDeliveryOrder(updateReq: UpdateDeliveryOrderRequest, user_id: string = undefined): Promise<DeliveryOrder> {
    const changes: any = { ...updateReq };
    const current = updateReq.status ? await this.GetEntityById(updateReq.delivery_order_id) : undefined;
    const timestampColumn = updateReq.status && current?.status !== updateReq.status ? STATUS_TIMESTAMP[updateReq.status] : undefined;
    if (timestampColumn) {
      changes[timestampColumn] = new Date();
    }
    return await this.UpdateEntity(updateReq.delivery_order_id, changes, user_id);
  }

  async DeleteDeliveryOrder(delivery_order_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(delivery_order_id, user_id);
  }

  async GetDeliveryOrderById(delivery_order_id: string): Promise<DeliveryOrder> {
    return await this.GetEntityById(delivery_order_id);
  }

  async GetDeliveryOrderByRef(order_ref: string): Promise<DeliveryOrder> {
    return await this.mRepository.findOne({ where: { order_ref: order_ref } });
  }

  async GetDeliveryOrdersByRefs(order_refs: string[]): Promise<DeliveryOrder[]> {
    if (order_refs.length === 0) {
      return [];
    }
    return await this.mRepository.find({ where: { order_ref: In(order_refs) } });
  }

  /** Every order reference in the table. */
  async GetAllOrderRefs(): Promise<string[]> {
    const rows = await this.mRepository.find({ select: ["order_ref"] as any });
    return rows.map((o) => o.order_ref);
  }

  /** Every order not deleted, oldest first. */
  async GetActiveDeliveryOrders(): Promise<DeliveryOrder[]> {
    return await this.mRepository.find({ where: { active: true } as any, order: { created_at: "ASC", order_ref: "ASC" } as any });
  }

  /** Puts orders back to Pending for a new mission and clears what the last mission recorded. */
  async ResetOrdersForMission(delivery_order_ids: string[]): Promise<void> {
    if (delivery_order_ids.length === 0) {
      return;
    }
    const clear = () => "NULL";
    await this.mRepository.update(
      { delivery_order_id: In(delivery_order_ids) },
      {
        status: DeliveryOrderStatus.Pending,
        dispatched_at: clear,
        in_flight_at: clear,
        returned_at: clear,
        completed_at: clear,
        rejected_at: clear,
        return_reason: clear,
        reject_reason: clear,
        updated_at: new Date(),
      } as any
    );
  }

  async SearchDeliveryOrder(filter: DeliveryOrderFilter): Promise<IPaginationResult<DeliveryOrder>> {
    return await this.SearchEntity(
      filter,
      [{ field: "delivery_order_id" }, { field: "order_ref" }, { field: "category" }, { field: "parse_status" }, { field: "status" }, { field: "request_tick_to", column: "request_tick", op: "lte" }],
      "request_tick ASC, order_ref ASC"
    );
  }
}

// bde_kovai_data_resource_version: 1.0.0
