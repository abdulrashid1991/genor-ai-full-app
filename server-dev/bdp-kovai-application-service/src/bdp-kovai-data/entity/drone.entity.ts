import { BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { DroneStatus, DroneType } from "../model/common.model";

/** A drone and its current condition. No delivery details live here. Audit log enabled. */
@Entity("drone")
@ObjectType()
export class Drone extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "drone_id",
  })
  drone_id: string;

  @Field(() => String)
  @Column("varchar", {
    nullable: false,
    unique: true,
    name: "drone_name",
  })
  drone_name: string;

  @Field(() => DroneType)
  @Column("varchar", {
    nullable: false,
    name: "drone_type",
  })
  drone_type: DroneType;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    name: "capacity_kg",
  })
  capacity_kg: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    name: "speed",
  })
  speed: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    name: "discharge_rate",
  })
  discharge_rate: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 100,
    name: "battery_percent",
  })
  battery_percent: number;

  @Field(() => DroneStatus)
  @Column("varchar", {
    nullable: false,
    default: DroneStatus.Idle,
    name: "status",
  })
  status: DroneStatus;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "pos_x",
  })
  pos_x: number;

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "pos_y",
  })
  pos_y: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "last_tick",
  })
  last_tick: number;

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
