import { AnyScalarType, CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { DroneWatchAudit } from "../entity/drone_watch_audit.entity";
import { DroneAction, RuleStage, VerdictSource, WatchVerdict } from "./common.model";

/** Append-only: there is no update or delete request. */
@InputType()
export class CreateDroneWatchAuditRequest {
  @Field(() => String) mission_id: string;
  @Field(() => String) drone_id: string;
  @Field(() => String, { nullable: true }) delivery_order_id?: string;
  @Field(() => String, { nullable: true }) order_assignment_id?: string;
  @Field(() => Int) tick: number;
  @Field(() => RuleStage) stage: RuleStage;
  @Field(() => DroneAction) requested_action: DroneAction;
  @Field(() => AnyScalarType, { nullable: true }) request_json?: any;
  @Field(() => Float, { nullable: true }) crash_probability?: number;
  @Field(() => String, { nullable: true }) llm_reason?: string;
  @Field(() => AnyScalarType, { nullable: true }) rule_results?: any;
  @Field(() => Boolean) mandatory_passed: boolean;
  @Field(() => WatchVerdict) verdict: WatchVerdict;
  @Field(() => VerdictSource) verdict_source: VerdictSource;
  @Field(() => String, { nullable: true }) failed_rule_code?: string;
  @Field(() => String, { nullable: true }) reason?: string;
}

@ObjectType()
export class DroneWatchAuditResponse extends ServiceResponse {
  @Field(() => DroneWatchAudit, { nullable: true }) drone_watch_audit?: DroneWatchAudit;
}

@ObjectType()
export class DroneWatchAuditListResponse extends PaginatedListResponse {
  @Field(() => [DroneWatchAudit], { nullable: true }) items?: DroneWatchAudit[];
}

@ArgsType()
export class DroneWatchAuditFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) mission_id?: string;
  @Field(() => String, { nullable: true }) drone_id?: string;
  @Field(() => String, { nullable: true }) delivery_order_id?: string;
  @Field(() => RuleStage, { nullable: true }) stage?: RuleStage;
  @Field(() => WatchVerdict, { nullable: true }) verdict?: WatchVerdict;
  @Field(() => Int, { nullable: true }) tick_from?: number;
  @Field(() => Int, { nullable: true }) tick_to?: number;
}

// bde_kovai_data_resource_version: 1.0.0
