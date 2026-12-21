import { BDFHealthCheckHelper } from "@bd-framework/bdf-server";
import { KovaiServerConfig } from "../config/server.config";

let serverConfig = new KovaiServerConfig();
BDFHealthCheckHelper.RunHealthCheck(serverConfig.BASE_URL(), serverConfig.PORT());
