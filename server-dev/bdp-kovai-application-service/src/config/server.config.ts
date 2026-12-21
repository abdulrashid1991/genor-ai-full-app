import { Utils } from "@bd-framework/bdf-core";
import { BDFServerConfig } from "@bd-framework/bdf-server";

export class KovaiServerConfig extends BDFServerConfig {
  public SERVER(): string {
    return process.env.SERVER;
  }
  public SERVICE_NAME(): string {
    return process.env.SERVICE_NAME;
  }
  public OnServerReady(): Promise<any> {
    return;
  }

  override ServerTimeOutSeconds(): number {
    return 120;
  }
  public ENV(): string {
    return process.env.ENV;
  }

  public BASE_URL(): string {
    return process.env.BASE_URL;
  }

  public PORT(): string {
    return process.env.PORT;
  }

  public NPM_PACKAGE_VERSION(): string {
    return process.env.npm_package_version;
  }

  public ENABLE_CLOUD_WATCH_LOGS(): boolean {
    return Utils.IsNullOrEmpty(process.env.ENABLE_CLOUD_WATCH_LOGS) ? false : process.env.ENABLE_CLOUD_WATCH_LOGS == "true";
  }

  public JWT_ENCRYPTION_KEY(): string {
    return process.env.JWT_ENCRYPTION_KEY;
  }

  /** The monitoring frontend runs on its own local port, a different origin. Set ALLOW_ALL_CORS=false to lock it down. */
  override ALLOW_ALL_CORS(): boolean {
    return process.env.ALLOW_ALL_CORS != "false";
  }

  /** The KovaiDelivery simulation API (sim_api in the hackathon repo). */
  public SIM_API_URL(): string {
    return Utils.IsNullOrEmpty(process.env.SIM_API_URL) ? "http://127.0.0.1:8100" : process.env.SIM_API_URL;
  }

  public async InitServices(): Promise<any> {
  }
}
