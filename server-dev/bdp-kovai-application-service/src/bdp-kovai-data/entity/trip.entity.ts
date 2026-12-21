import { BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, Index, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { TripStatus } from "../model/common.model";

/**
 * One flight of a drone from the hub and back, carrying one or more orders.
 * The orders and their stop sequence are in order_assignment (trip_id, stop_sequence).
 * A trip cut short by drone watch is Aborted; the orders still on board fly again on a new trip of the same drone.
 */
@Entity("trip")
@Index(["mission_id", "drone_id"])
@ObjectType()
export class Trip extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "trip_id",
  })
  trip_id: string;

  @Field(() => String)
  @Column("uuid", {
    nullable: false,
    name: "mission_id",
  })
  mission_id: string;

  @Field(() => String)
  @Column("uuid", {
    nullable: false,
    name: "drone_id",
  })
  drone_id: string;

  @Field(() => TripStatus)
  @Column("varchar", {
    nullable: false,
    default: TripStatus.Planned,
    name: "status",
  })
  status: TripStatus;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 1,
    name: "attempt",
  })
  attempt: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "stop_count",
  })
  stop_count: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "total_mass_kg",
  })
  total_mass_kg: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "planned_distance",
  })
  planned_distance: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "planned_battery",
  })
  planned_battery: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    name: "planned_tick",
  })
  planned_tick: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "departed_tick",
  })
  departed_tick: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "closed_tick",
  })
  closed_tick: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "delivered_count",
  })
  delivered_count: number;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "close_reason",
  })
  close_reason: string;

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
