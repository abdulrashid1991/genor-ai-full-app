import { AnyScalarType, BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { DeliveryOrderStatus, OrderCategory, ParseStatus } from "../model/common.model";

/**
 * A delivery order. raw_input is kept exactly as received, in any format, before the parser turns it into structured_json.
 * Status timestamps record each step of its life. Audit log enabled.
 */
@Entity("delivery_order")
@ObjectType()
export class DeliveryOrder extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "delivery_order_id",
  })
  delivery_order_id: string;

  @Field(() => String)
  @Column("varchar", {
    nullable: false,
    unique: true,
    name: "order_ref",
  })
  order_ref: string;

  @Field(() => String)
  @Column("text", {
    nullable: false,
    name: "raw_input",
  })
  raw_input: string;

  @Field(() => AnyScalarType, { nullable: true })
  @Column("jsonb", {
    nullable: true,
    name: "structured_json",
  })
  structured_json: any;

  @Field(() => ParseStatus)
  @Column("varchar", {
    nullable: false,
    default: ParseStatus.Pending,
    name: "parse_status",
  })
  parse_status: ParseStatus;

  @Field(() => OrderCategory, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "category",
  })
  category: OrderCategory;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "mass_kg",
  })
  mass_kg: number;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "dest_x",
  })
  dest_x: number;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "dest_y",
  })
  dest_y: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "request_tick",
  })
  request_tick: number;

  @Field(() => DeliveryOrderStatus)
  @Column("varchar", {
    nullable: false,
    default: DeliveryOrderStatus.Pending,
    name: "status",
  })
  status: DeliveryOrderStatus;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "received_at",
  })
  received_at: Date;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "dispatched_at",
  })
  dispatched_at: Date;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "in_flight_at",
  })
  in_flight_at: Date;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "returned_at",
  })
  returned_at: Date;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "completed_at",
  })
  completed_at: Date;

  @Field(() => Date, { nullable: true })
  @Column("timestamptz", {
    nullable: true,
    name: "rejected_at",
  })
  rejected_at: Date;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "return_reason",
  })
  return_reason: string;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "reject_reason",
  })
  reject_reason: string;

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
