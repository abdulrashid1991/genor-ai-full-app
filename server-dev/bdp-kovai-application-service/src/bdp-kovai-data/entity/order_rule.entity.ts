import { BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { DroneType, OrderCategory, OrderRuleKind } from "../model/common.model";

/**
 * Configurable order rules.
 * CategoryScore: category + score, no drone type (e.g. Medical adds 100).
 * DroneCapability: drone_type + max_mass_kg + max_distance (e.g. Speedster carries up to 2 kg, up to 25 units).
 * An order that no enabled DroneCapability rule can carry is not deliverable.
 * TripBatching: max_stops + max_detour + max_angle, with or without a drone_type (e.g. at most 3 stops, each adding at most 6 units, within 45 degrees of the first).
 */
@Entity("order_rule")
@ObjectType()
export class OrderRule extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "order_rule_id",
  })
  order_rule_id: string;

  @Field(() => String)
  @Column("varchar", {
    nullable: false,
    unique: true,
    name: "rule_code",
  })
  rule_code: string;

  @Field(() => String)
  @Column("varchar", {
    nullable: false,
    name: "rule_name",
  })
  rule_name: string;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "description",
  })
  description: string;

  @Field(() => OrderRuleKind)
  @Column("varchar", {
    nullable: false,
    name: "rule_kind",
  })
  rule_kind: OrderRuleKind;

  @Field(() => OrderCategory, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "category",
  })
  category: OrderCategory;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "score",
  })
  score: number;

  @Field(() => DroneType, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "drone_type",
  })
  drone_type: DroneType;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "max_mass_kg",
  })
  max_mass_kg: number;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "max_distance",
  })
  max_distance: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "max_stops",
  })
  max_stops: number;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "max_detour",
  })
  max_detour: number;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "max_angle",
  })
  max_angle: number;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "sort_order",
  })
  sort_order: number;

  @Field(() => Boolean)
  @Column("boolean", {
    nullable: false,
    default: true,
    name: "enabled",
  })
  enabled: boolean;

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
