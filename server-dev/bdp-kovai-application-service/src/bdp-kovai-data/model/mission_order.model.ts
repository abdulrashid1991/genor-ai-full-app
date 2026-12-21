import { AnyScalarType, CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { MissionOrder } from "../entity/mission_order.entity";

@InputType()
export class CreateMissionOrderRequest {
  @Field(() => String) mission_id: string;
  @Field(() => String) delivery_order_id: string;
  @Field(() => Float, { nullable: true }) priority_score?: number;
  @Field(() => AnyScalarType, { nullable: true }) score_breakdown?: any;
  @Field(() => Boolean, { nullable: true }) deliverable?: boolean;
  @Field(() => Int, { nullable: true }) released_tick?: number;
}

@InputType()
export class UpdateMissionOrderRequest {
  @Field(() => String) mission_order_id: string;
  @Field(() => Float, { nullable: true }) priority_score?: number;
  @Field(() => AnyScalarType, { nullable: true }) score_breakdown?: any;
  @Field(() => Boolean, { nullable: true }) deliverable?: boolean;
  @Field(() => String, { nullable: true }) drone_id?: string;
  @Field(() => Int, { nullable: true }) attempt_count?: number;
  @Field(() => Int, { nullable: true }) released_tick?: number;
  @Field(() => Int, { nullable: true }) dispatched_tick?: number;
  @Field(() => Int, { nullable: true }) completed_tick?: number;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class MissionOrderResponse extends ServiceResponse {
  @Field(() => MissionOrder, { nullable: true }) mission_order?: MissionOrder;
}

@ObjectType()
export class MissionOrderListResponse extends PaginatedListResponse {
  @Field(() => [MissionOrder], { nullable: true }) items?: MissionOrder[];
}

/** Sorted by priority_score, highest first. */
@ArgsType()
export class MissionOrderFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) mission_order_id?: string;
  @Field(() => String, { nullable: true }) mission_id?: string;
  @Field(() => String, { nullable: true }) delivery_order_id?: string;
  @Field(() => String, { nullable: true }) drone_id?: string;
  @Field(() => Boolean, { nullable: true }) deliverable?: boolean;
}

// bde_kovai_data_resource_version: 1.0.0
