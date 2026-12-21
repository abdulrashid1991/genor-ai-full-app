import { CommonSearchFilter, PaginatedListResponse } from "@bd-framework/bdf-data";
import { ServiceResponse } from "@bd-framework/bdf-server";
import { ArgsType, Field, InputType, Int, ObjectType } from "type-graphql";
import { OrderAssignment } from "../entity/order_assignment.entity";
import { AssignmentStatus } from "./common.model";

@InputType()
export class CreateOrderAssignmentRequest {
  @Field(() => String) mission_id: string;
  @Field(() => String) delivery_order_id: string;
  @Field(() => String) drone_id: string;
  @Field(() => Int) assigned_tick: number;
  @Field(() => String, { nullable: true }) trip_id?: string;
  @Field(() => Int, { nullable: true }) stop_sequence?: number;
}

@InputType()
export class UpdateOrderAssignmentRequest {
  @Field(() => String) order_assignment_id: string;
  @Field(() => AssignmentStatus, { nullable: true }) status?: AssignmentStatus;
  @Field(() => Int, { nullable: true }) closed_tick?: number;
  @Field(() => String, { nullable: true }) drone_response_reason?: string;
  @Field(() => Boolean, { nullable: true }) active?: boolean;
}

@ObjectType()
export class OrderAssignmentResponse extends ServiceResponse {
  @Field(() => OrderAssignment, { nullable: true }) order_assignment?: OrderAssignment;
}

@ObjectType()
export class OrderAssignmentListResponse extends PaginatedListResponse {
  @Field(() => [OrderAssignment], { nullable: true }) items?: OrderAssignment[];
}

@ArgsType()
export class OrderAssignmentFilter extends CommonSearchFilter {
  @Field(() => String, { nullable: true }) order_assignment_id?: string;
  @Field(() => String, { nullable: true }) mission_id?: string;
  @Field(() => String, { nullable: true }) delivery_order_id?: string;
  @Field(() => String, { nullable: true }) drone_id?: string;
  @Field(() => String, { nullable: true }) trip_id?: string;
  @Field(() => AssignmentStatus, { nullable: true }) status?: AssignmentStatus;
}

// bde_kovai_data_resource_version: 1.0.0
