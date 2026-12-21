import { CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { Mission } from "../entity/mission.entity";
import { MissionStatus, Weather } from "./common.model";

@InputType()
export class CreateMissionRequest {
  @Field(() => String, { nullable: true }) mission_name?: string;
  @Field(() => String, { nullable: true }) sim_mission_id?: string;
  @Field(() => String, { nullable: true }) dataset?: string;
  @Field(() => Int) drone_count: number;
  @Field(() => Int) order_count: number;
  @Field(() => Int, { nullable: true }) seed?: number;
  @Field(() => Int, { nullable: true }) max_ticks?: number;
}

@InputType()
export class UpdateMissionRequest {
  @Field(() => String) mission_id: string;
  @Field(() => String, { nullable: true }) mission_name?: string;
  @Field(() => MissionStatus, { nullable: true }) status?: MissionStatus;
  @Field(() => String, { nullable: true }) sim_mission_id?: string;
  @Field(() => Int, { nullable: true }) current_tick?: number;
  @Field(() => Weather, { nullable: true }) weather?: Weather;
  @Field(() => Int, { nullable: true }) deliveries?: number;
  @Field(() => Int, { nullable: true }) crashes?: number;
  @Field(() => Float, { nullable: true }) distance_traveled?: number;
  @Field(() => Float, { nullable: true }) battery_used?: number;
  @Field(() => Float, { nullable: true }) efficiency_score?: number;
  @Field(() => Date, { nullable: true }) started_at?: Date;
  @Field(() => Date, { nullable: true }) ended_at?: Date;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class MissionResponse extends ServiceResponse {
  @Field(() => Mission, { nullable: true }) mission?: Mission;
}

@ObjectType()
export class MissionListResponse extends PaginatedListResponse {
  @Field(() => [Mission], { nullable: true }) items?: Mission[];
}

@ArgsType()
export class MissionFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) mission_id?: string;
  @Field(() => String, { nullable: true }) mission_name?: string;
  @Field(() => MissionStatus, { nullable: true }) status?: MissionStatus;
}

// bde_kovai_data_resource_version: 1.0.0
