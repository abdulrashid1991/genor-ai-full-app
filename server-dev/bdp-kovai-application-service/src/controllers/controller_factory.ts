import { BDFBaseController, BDFControllerFactory } from "@bd-framework/bdf-server";
import { SimulationController } from "./simulation.controller";
import { ToolsController } from "./tools.controller";

export class KovaiControllerFactory extends BDFControllerFactory {
  getControllers(): Array<BDFBaseController> {
    return [
      new SimulationController("1.0.0", "simulation"),
      new ToolsController("1.0.0", "tools")
    ];
  }
}
