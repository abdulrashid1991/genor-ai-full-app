import { AnyScalarType, BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, Index, PrimaryGeneratedColumn, VersionColumn } from "typeorm";

/** The order manager's queue for one mission: the order's priority score and who is carrying it. */
@Entity("mission_order")
@Index(["mission_id", "delivery_order_id"], { unique: true })
@ObjectType()
export class MissionOrder extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "mission_order_id",
  })
  mission_order_id: string;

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

  @Field(() => Float)
  @Column("float", {
    nullable: false,
    default: 0,
    name: "priority_score",
  })
  priority_score: number;

  /** The order rules that contributed to the score. */
  @Field(() => AnyScalarType, { nullable: true })
  @Column("jsonb", {
    nullable: true,
    name: "score_breakdown",
  })
  score_breakdown: any;

  /** False when no drone capability rule can carry the order; it is then never assigned. */
  @Field(() => Boolean)
  @Column("boolean", {
    nullable: false,
    default: true,
    name: "deliverable",
  })
  deliverable: boolean;

  @Field(() => String, { nullable: true })
  @Column("uuid", {
    nullable: true,
    name: "drone_id",
  })
  drone_id: string;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    default: 0,
    name: "attempt_count",
  })
  attempt_count: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "released_tick",
  })
  released_tick: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "dispatched_tick",
  })
  dispatched_tick: number;

  @Field(() => Int, { nullable: true })
  @Column("int", {
    nullable: true,
    name: "completed_tick",
  })
  completed_tick: number;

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
