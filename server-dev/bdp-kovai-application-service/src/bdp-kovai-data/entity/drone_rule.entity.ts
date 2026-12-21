import { BDFBaseEntity } from "@bd-framework/bdf-data";
import { Field, Float, Int, ObjectType } from "type-graphql";
import { Column, Entity, PrimaryGeneratedColumn, VersionColumn } from "typeorm";
import { DroneType, RuleFailAction, RuleStage } from "../model/common.model";

/**
 * Configurable drone watch rules. The check behind each rule_code is in code; this row switches it on,
 * says whether it is mandatory, sets its threshold and what happens when it fails.
 * drone_type empty means the rule applies to every drone type.
 * A failed mandatory rule always decides the verdict, whatever the LLM crash score says.
 */
@Entity("drone_rule")
@ObjectType()
export class DroneRule extends BDFBaseEntity {
  @Field(() => String)
  @PrimaryGeneratedColumn("uuid", {
    name: "drone_rule_id",
  })
  drone_rule_id: string;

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

  @Field(() => RuleStage)
  @Column("varchar", {
    nullable: false,
    name: "stage",
  })
  stage: RuleStage;

  @Field(() => Boolean)
  @Column("boolean", {
    nullable: false,
    default: false,
    name: "mandatory",
  })
  mandatory: boolean;

  @Field(() => DroneType, { nullable: true })
  @Column("varchar", {
    nullable: true,
    name: "drone_type",
  })
  drone_type: DroneType;

  @Field(() => Float, { nullable: true })
  @Column("float", {
    nullable: true,
    name: "threshold",
  })
  threshold: number;

  @Field(() => RuleFailAction)
  @Column("varchar", {
    nullable: false,
    default: RuleFailAction.Warn,
    name: "on_fail",
  })
  on_fail: RuleFailAction;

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
