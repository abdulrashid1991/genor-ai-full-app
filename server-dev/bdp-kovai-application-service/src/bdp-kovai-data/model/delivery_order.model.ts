import { AnyScalarType, CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { DeliveryOrder } from "../entity/delivery_order.entity";
import { DeliveryOrderStatus, OrderCategory, ParseStatus } from "./common.model";

/** Only order_ref and raw_input are required: an order is stored as received, then parsed. */
@InputType()
export class CreateDeliveryOrderRequest {
  @Field(() => String) order_ref: string;
  @Field(() => String) raw_input: string;
  @Field(() => AnyScalarType, { nullable: true }) structured_json?: any;
  @Field(() => ParseStatus, { nullable: true }) parse_status?: ParseStatus;
  @Field(() => OrderCategory, { nullable: true }) category?: OrderCategory;
  @Field(() => Float, { nullable: true }) mass_kg?: number;
  @Field(() => Float, { nullable: true }) dest_x?: number;
  @Field(() => Float, { nullable: true }) dest_y?: number;
  @Field(() => Int, { nullable: true }) request_tick?: number;
  @Field(() => Date, { nullable: true }) received_at?: Date;
}

@InputType()
export class BulkCreateDeliveryOrderRequest {
  @Field(() => [CreateDeliveryOrderRequest]) delivery_orders: CreateDeliveryOrderRequest[];
}

@InputType()
export class UpdateDeliveryOrderRequest {
  @Field(() => String) delivery_order_id: string;
  @Field(() => AnyScalarType, { nullable: true }) structured_json?: any;
  @Field(() => ParseStatus, { nullable: true }) parse_status?: ParseStatus;
  @Field(() => OrderCategory, { nullable: true }) category?: OrderCategory;
  @Field(() => Float, { nullable: true }) mass_kg?: number;
  @Field(() => Float, { nullable: true }) dest_x?: number;
  @Field(() => Float, { nullable: true }) dest_y?: number;
  @Field(() => Int, { nullable: true }) request_tick?: number;
  @Field(() => DeliveryOrderStatus, { nullable: true }) status?: DeliveryOrderStatus;
  @Field(() => String, { nullable: true }) return_reason?: string;
  @Field(() => String, { nullable: true }) reject_reason?: string;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class DeliveryOrderResponse extends ServiceResponse {
  @Field(() => DeliveryOrder, { nullable: true }) delivery_order?: DeliveryOrder;
}

@ObjectType()
export class DeliveryOrderListResponse extends PaginatedListResponse {
  @Field(() => [DeliveryOrder], { nullable: true }) items?: DeliveryOrder[];
}

@ArgsType()
export class DeliveryOrderFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) delivery_order_id?: string;
  @Field(() => String, { nullable: true }) order_ref?: string;
  @Field(() => OrderCategory, { nullable: true }) category?: OrderCategory;
  @Field(() => ParseStatus, { nullable: true }) parse_status?: ParseStatus;
  @Field(() => DeliveryOrderStatus, { nullable: true }) status?: DeliveryOrderStatus;
  @Field(() => Int, { nullable: true }) request_tick_to?: number;
}

// bde_kovai_data_resource_version: 1.0.0
