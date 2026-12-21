import { CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { Drone } from "../entity/drone.entity";
import { DroneStatus, DroneType } from "./common.model";

@InputType()
export class CreateDroneRequest {
  @Field(() => String) drone_name: string;
  @Field(() => DroneType) drone_type: DroneType;
  @Field(() => Float) capacity_kg: number;
  @Field(() => Float) speed: number;
  @Field(() => Float) discharge_rate: number;
  @Field(() => Float, { nullable: true }) battery_percent?: number;
  @Field(() => DroneStatus, { nullable: true }) status?: DroneStatus;
  @Field(() => Float, { nullable: true }) pos_x?: number;
  @Field(() => Float, { nullable: true }) pos_y?: number;
}

@InputType()
export class BulkCreateDroneRequest {
  @Field(() => [CreateDroneRequest]) drones: CreateDroneRequest[];
}

@InputType()
export class UpdateDroneRequest {
  @Field(() => String) drone_id: string;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => Float, { nullable: true }) capacity_kg?: number;
  @Field(() => Float, { nullable: true }) speed?: number;
  @Field(() => Float, { nullable: true }) discharge_rate?: number;
  @Field(() => Float, { nullable: true }) battery_percent?: number;
  @Field(() => DroneStatus, { nullable: true }) status?: DroneStatus;
  @Field(() => Float, { nullable: true }) pos_x?: number;
  @Field(() => Float, { nullable: true }) pos_y?: number;
  @Field(() => Int, { nullable: true }) last_tick?: number;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class DroneResponse extends ServiceResponse {
  @Field(() => Drone, { nullable: true }) drone?: Drone;
}

@ObjectType()
export class DroneListResponse extends PaginatedListResponse {
  @Field(() => [Drone], { nullable: true }) items?: Drone[];
}

@ArgsType()
export class DroneFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) drone_id?: string;
  @Field(() => String, { nullable: true }) drone_name?: string;
  @Field(() => DroneType, { nullable: true }) drone_type?: DroneType;
  @Field(() => DroneStatus, { nullable: true }) status?: DroneStatus;
}

// bde_kovai_data_resource_version: 1.0.0
