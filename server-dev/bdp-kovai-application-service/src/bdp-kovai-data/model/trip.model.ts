import { CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, Float, InputType, Int, ObjectType } from "type-graphql";
import { Trip } from "../entity/trip.entity";
import { TripStatus } from "./common.model";

@InputType()
export class CreateTripRequest {
  @Field(() => String, { nullable: true }) trip_id?: string;
  @Field(() => String) mission_id: string;
  @Field(() => String) drone_id: string;
  @Field(() => Int) planned_tick: number;
  @Field(() => TripStatus, { nullable: true }) status?: TripStatus;
  @Field(() => Int, { nullable: true }) attempt?: number;
  @Field(() => Int, { nullable: true }) stop_count?: number;
  @Field(() => Float, { nullable: true }) total_mass_kg?: number;
  @Field(() => Float, { nullable: true }) planned_distance?: number;
  @Field(() => Float, { nullable: true }) planned_battery?: number;
}

@InputType()
export class UpdateTripRequest {
  @Field(() => String) trip_id: string;
  @Field(() => TripStatus, { nullable: true }) status?: TripStatus;
  @Field(() => Int, { nullable: true }) departed_tick?: number;
  @Field(() => Int, { nullable: true }) closed_tick?: number;
  @Field(() => Int, { nullable: true }) delivered_count?: number;
  @Field(() => String, { nullable: true }) close_reason?: string;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class TripResponse extends ServiceResponse {
  @Field(() => Trip, { nullable: true }) trip?: Trip;
}

@ObjectType()
export class TripListResponse extends PaginatedListResponse {
  @Field(() => [Trip], { nullable: true }) items?: Trip[];
}

@ArgsType()
export class TripFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) trip_id?: string;
  @Field(() => String, { nullable: true }) mission_id?: string;
  @Field(() => String, { nullable: true }) drone_id?: string;
  @Field(() => TripStatus, { nullable: true }) status?: TripStatus;
}

// bde_kovai_data_resource_version: 1.0.0
