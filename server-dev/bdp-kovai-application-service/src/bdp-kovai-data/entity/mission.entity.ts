import { BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { MissionStatus, Weather } from "../model/common.model";

/** One simulation run: its config, its clock and its running scores. The simulator itself keeps the world state in memory. */
@Entity("mission")
@ObjectType()
export class Mission extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "mission_id",
  })
  mission_id: string;

  @Field(() => String, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "mission_name",
  })
  mission_name: string;

  /** The mission's id in the simulation API. */
  @Field(() => String, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "sim_mission_id",
  })
  sim_mission_id: string;

  @Field(() => String, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "dataset",
  })
  dataset: string;

  @Field(() => MissionStatus)
  @Column("varchar", {
    nullable: false,
    default: MissionStatus.Created,
    name: "status",
  })
  status: MissionStatus;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    name: "drone_count",
  })
  drone_count: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    name: "order_count",
  })
  order_count: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 42,
    name: "seed",
  })
  seed: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 1000,
    name: "max_ticks",
  })
  max_ticks: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "current_tick",
  })
  current_tick: number;

  @Field(() => Weather)
  @Column("varchar", {
    nullable: false,
    default: Weather.Clear,
    name: "weather",
  })
  weather: Weather;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "deliveries",
  })
  deliveries: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "crashes",
  })
  crashes: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "distance_traveled",
  })
  distance_traveled: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "battery_used",
  })
  battery_used: number;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "efficiency_score",
  })
  efficiency_score: number;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "started_at",
  })
  started_at: Date;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "ended_at",
  })
  ended_at: Date;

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
