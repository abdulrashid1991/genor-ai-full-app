import { BDFConnectionHelper } from "@bd-framework/bdf-data";
import { BDFExpressServer, BDFGQLServer } from "@bd-framework/bdf-server";
import { KovaiOpenAuthMiddleWare } from "./bdp-kovai-data/middleware/open.auth.middleware";
import { KovaiServerConfig } from "./config/server.config";
import { KovaiDataConfig } from "./config/data.config";
import { KovaiControllerFactory } from "./controllers/controller_factory";
import { KovaiResolverMap } from "./resolver/resolver_map";

let expressServer = new BDFExpressServer();
expressServer.LoadEnv(process.env.ENV);

let serverConfig = new KovaiServerConfig();
let dataConfig = new KovaiDataConfig();

let controllerFactory = new KovaiControllerFactory();
let gqlServer = new BDFGQLServer();
let apolloAuthMiddleWare = new KovaiOpenAuthMiddleWare();

(global as any).schema = (global as any).schema || gqlServer.GenerateSchemaWithAuth(new KovaiResolverMap(), apolloAuthMiddleWare);

BDFConnectionHelper.Instance().CreateConnection(dataConfig).then(async (connection: BDFConnectionHelper) => {
  console.log("APP: DB Connection Success -> " + BDFConnectionHelper.Instance().GetConnection().name);

  await serverConfig.InitServices();
  let app = await expressServer.InitExpressApp(serverConfig, controllerFactory);
  let apolloServer = gqlServer.CreateApolloServerWithAuth((global as any).schema, app);
  gqlServer.CreateExpressServer(serverConfig, app, apolloServer, apolloAuthMiddleWare);
  console.log("Server started Successfully - ", serverConfig.NPM_PACKAGE_VERSION());
});
