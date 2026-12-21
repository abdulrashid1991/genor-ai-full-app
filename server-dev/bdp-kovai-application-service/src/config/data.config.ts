import { Utils } from "@bd-framework/bdf-core";
import { BDFDataConfig } from "@bd-framework/bdf-data";

/** bdf-data 4.0.101+ keeps its own tables (bd_system.counter and others) and needs them listed with ours. */
export class KovaiDataConfig extends BDFDataConfig {
  public DB_HOST(): string {
    return process.env.DB_HOST;
  }
  public DB_PORT(): number {
    return Number.parseInt(process.env.DB_PORT);
  }
  public DB_USER_NAME(): string {
    return process.env.DB_USER_NAME;
  }
  public DB_PASSWORD(): string {
    return process.env.DB_PASSWORD;
  }
  public DB_SCHEMA(): string {
    return process.env.DB_SCHEMA;
  }
  public DB_MAIN_DATABASE(): string {
    return process.env.DB_MAIN_DATABASE;
  }
  public DB_ENTITIES(): string[] {
    if (!Utils.IsNullOrEmpty(process.env.SERVER) && process.env.SERVER.includes("lambda")) {
      return ["./bdp-kovai-data/entity/**/*.js", ...BDFDataConfig.GetSystemEntities()];
    } else {
      return ["dist/bdp-kovai-data/entity/**/*.js", ...BDFDataConfig.GetSystemEntities()];
    }
  }
  public SERVICE_NAME(): string {
    return process.env.SERVICE_NAME;
  }
  public ENV(): string {
    return process.env.ENV;
  }

  public DEFAULT_DB_HOST(): string {
    return process.env.DB_HOST;
  }
  public DEFAULT_DB_PORT(): number {
    return Number.parseInt(process.env.DB_PORT);
  }
  public DEFAULT_DB_USER_NAME(): string {
    return process.env.DB_USER_NAME;
  }
  public DEFAULT_DB_PASSWORD(): string {
    return process.env.DB_PASSWORD;
  }
  public DEFAULT_DB_SCHEMA(): string {
    return process.env.DB_SCHEMA;
  }
  public DEFAULT_DB_MAIN_DATABASE(): string {
    return process.env.DB_MAIN_DATABASE;
  }
  public DEFAULT_DB_ENTITIES(): string[] {
    if (!Utils.IsNullOrEmpty(process.env.SERVER) && process.env.SERVER.includes("lambda")) {
      return ["./bdp-kovai-data/entity/**/*.js", ...BDFDataConfig.GetSystemEntities()];
    } else {
      return ["dist/bdp-kovai-data/entity/**/*.js", ...BDFDataConfig.GetSystemEntities()];
    }
  }

  public InitConnection(): Promise<any> {
    return undefined;
  }
}
