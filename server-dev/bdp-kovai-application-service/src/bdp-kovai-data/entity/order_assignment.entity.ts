import { BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Int, ObjectType } from "type-graphql";
import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { AssignmentStatus } from "../model/common.model";

/** One order on one trip of a drone: its place in the stop sequence, and how it ended. */
@Entity("order_assignment")
@ObjectType()
export class OrderAssignment extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "order_assignment_id",
  })
  order_assignment_id: string;

  @Field(() => String)
  @Column("uuid", {
    nullable: false,
    name: "mission_id",
  })
  mission_id: string;

  @Field(() => String)
  @Column("uuid", {
    nullable: false,
    name: "delivery_order_id",
  })
  delivery_order_id: string;

  @Field(() => String)
  @Column("uuid", {
    nullable: false,
    name: "drone_id",
  })
  drone_id: string;

  @Field(() => String, { nullable: true })
  @Column("uuid", {
    nullable: true,
    name: "trip_id",
  })
  trip_id: string;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "stop_sequence",
  })
  stop_sequence: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    name: "assigned_tick",
  })
  assigned_tick: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "closed_tick",
  })
  closed_tick: number;

  @Field(() => AssignmentStatus)
  @Column("varchar", {
    nullable: false,
    default: AssignmentStatus.Proposed,
    name: "status",
  })
  status: AssignmentStatus;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "drone_response_reason",
  })
  drone_response_reason: string;

  @Field(() => Boolean)
  @Column("boolean", {
    nullable: false,
    default: true,
    name: "active",
  })
  active: boolean;

  @Field(() => Int, { nullable: true })
  @VersionColumn({
    name: "version",
  })
  version: number;
}

// bde_kovai_data_resource_version: 1.0.0
