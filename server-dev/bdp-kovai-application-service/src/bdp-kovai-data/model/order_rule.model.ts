import { CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { OrderRule } from "../entity/order_rule.entity";
import { DroneType, OrderCategory, OrderRuleKind } from "./common.model";

/** CategoryScore needs category and score. DroneCapability needs drone_type, max_mass_kg and max_distance. TripBatching needs max_stops, max_detour and max_angle. */
@InputType()
export class CreateOrderRuleRequest {
  @Field(() => String) rule_code: string;
  @Field(() => String) rule_name: string;
  @Field(() => String, { nullable: true }) description?: string;
  @Field(() => OrderRuleKind) rule_kind: OrderRuleKind;
  @Field(() => OrderCategory, { nullable: true }) category?: OrderCategory;
  @Field(() => Float, { nullable: true }) score?: number;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Float, { nullable: true }) max_mass_kg?: number;
  @Field(() => Float, { nullable: true }) max_distance?: number;
  @Field(() => Int, { nullable: true }) max_stops?: number;
  @Field(() => Float, { nullable: true }) max_detour?: number;
  @Field(() => Float, { nullable: true }) max_angle?: number;
  @Field(() => Int, { nullable: true }) sort_order?: number;
  @Field(() => Boolean, { nullable: true }) enabled?: boolean;
}

@InputType()
export class UpdateOrderRuleRequest {
  @Field(() => String) order_rule_id: string;
  @Field(() => String, { nullable: true }) rule_name?: string;
  @Field(() => String, { nullable: true }) description?: string;
  @Field(() => OrderCategory, { nullable: true }) category?: OrderCategory;
  @Field(() => Float, { nullable: true }) score?: number;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Float, { nullable: true }) max_mass_kg?: number;
  @Field(() => Float, { nullable: true }) max_distance?: number;
  @Field(() => Int, { nullable: true }) max_stops?: number;
  @Field(() => Float, { nullable: true }) max_detour?: number;
  @Field(() => Float, { nullable: true }) max_angle?: number;
  @Field(() => Int, { nullable: true }) sort_order?: number;
  @Field(() => Boolean, { nullable: true }) enabled?: boolean;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class OrderRuleResponse extends ServiceResponse {
  @Field(() => OrderRule, { nullable: true }) order_rule?: OrderRule;
}

@ObjectType()
export class OrderRuleListResponse extends PaginatedListResponse {
  @Field(() => [OrderRule], { nullable: true }) items?: OrderRule[];
}

/** Sorted by sort_order. */
@ArgsType()
export class OrderRuleFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) rule_code?: string;
  @Field(() => OrderRuleKind, { nullable: true }) rule_kind?: OrderRuleKind;
  @Field(() => OrderCategory, { nullable: true }) category?: OrderCategory;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Boolean, { nullable: true }) enabled?: boolean;
}

// bde_kovai_data_resource_version: 1.0.0
