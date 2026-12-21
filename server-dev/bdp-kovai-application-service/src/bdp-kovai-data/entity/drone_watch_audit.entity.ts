import { AnyScalarType, BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { DroneAction, RuleStage, VerdictSource, WatchVerdict } from "../model/common.model";

/** Every call between a drone and drone watch: what the drone asked, what each rule and the LLM said, and the verdict. Append-only. */
@Entity("drone_watch_audit")
@Index(["mission_id", "drone_id", "tick"])
@ObjectType()
export class DroneWatchAudit extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "drone_watch_audit_id",
  })
  drone_watch_audit_id: string;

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

  @Field(() => String, { nullable: true })
  @Column("uuid", {
    nullable: true,
    name: "delivery_order_id",
  })
  delivery_order_id: string;

  @Field(() => String, { nullable: true })
  @Column("uuid", {
    nullable: true,
    name: "order_assignment_id",
  })
  order_assignment_id: string;

  @Field(() => Int)
  @Column("int", {
    nullable: false,
    name: "tick",
  })
  tick: number;

  @Field(() => RuleStage)
  @Column("varchar", {
    nullable: false,
    name: "stage",
  })
  stage: RuleStage;

  @Field(() => DroneAction)
  @Column("varchar", {
    nullable: false,
    name: "requested_action",
  })
  requested_action: DroneAction;

  /** What the drone sent: battery, position, weather, distances. */
  @Field(() => AnyScalarType, { nullable: true })
  @Column("jsonb", {
    nullable: true,
    name: "request_json",
  })
  request_json: any;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "crash_probability",
  })
  crash_probability: number;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "llm_reason",
  })
  llm_reason: string;

  /** Each rule checked: code, passed, mandatory, measured value. */
  @Field(() => AnyScalarType, { nullable: true })
  @Column("jsonb", {
    nullable: true,
    name: "rule_results",
  })
  rule_results: any;

  @Field(() => Boolean)
  @Column("boolean", {
    nullable: false,
    name: "mandatory_passed",
  })
  mandatory_passed: boolean;

  @Field(() => WatchVerdict)
  @Column("varchar", {
    nullable: false,
    name: "verdict",
  })
  verdict: WatchVerdict;

  @Field(() => VerdictSource)
  @Column("varchar", {
    nullable: false,
    name: "verdict_source",
  })
  verdict_source: VerdictSource;

  @Field(() => String, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "failed_rule_code",
  })
  failed_rule_code: string;

  @Field(() => String, { nullable: true })
  @Column("text", {
    nullable: true,
    name: "reason",
  })
  reason: string;
}

// bde_kovai_data_resource_version: 1.0.0
