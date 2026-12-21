import { CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { DroneRule } from "../entity/drone_rule.entity";
import { DroneType, RuleFailAction, RuleStage } from "./common.model";

@InputType()
export class CreateDroneRuleRequest {
  @Field(() => String) rule_code: string;
  @Field(() => String) rule_name: string;
  @Field(() => String, { nullable: true }) description?: string;
  @Field(() => RuleStage) stage: RuleStage;
  @Field(() => Boolean) mandatory: boolean;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Float, { nullable: true }) threshold?: number;
  @Field(() => RuleFailAction) on_fail: RuleFailAction;
  @Field(() => Int, { nullable: true }) sort_order?: number;
  @Field(() => Boolean, { nullable: true }) enabled?: boolean;
}

@InputType()
export class UpdateDroneRuleRequest {
  @Field(() => String) drone_rule_id: string;
  @Field(() => String, { nullable: true }) rule_name?: string;
  @Field(() => String, { nullable: true }) description?: string;
  @Field(() => RuleStage, { nullable: true }) stage?: RuleStage;
  @Field(() => Boolean, { nullable: true }) mandatory?: boolean;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Float, { nullable: true }) threshold?: number;
  @Field(() => RuleFailAction, { nullable: true }) on_fail?: RuleFailAction;
  @Field(() => Int, { nullable: true }) sort_order?: number;
  @Field(() => Boolean, { nullable: true }) enabled?: boolean;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class DroneRuleResponse extends ServiceResponse {
  @Field(() => DroneRule, { nullable: true }) drone_rule?: DroneRule;
}

@ObjectType()
export class DroneRuleListResponse extends PaginatedListResponse {
  @Field(() => [DroneRule], { nullable: true }) items?: DroneRule[];
}

/** Sorted by sort_order. */
@ArgsType()
export class DroneRuleFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) rule_code?: string;
  @Field(() => RuleStage, { nullable: true }) stage?: RuleStage;
  @Field(() => Boolean, { nullable: true }) mandatory?: boolean;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Boolean, { nullable: true }) enabled?: boolean;
}

// bde_kovai_data_resource_version: 1.0.0
