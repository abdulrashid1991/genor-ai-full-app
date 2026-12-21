import { Request } from "express";
import { AuthChecker } from "type-graphql";
import type { IApolloAuthMiddleWare } from "@bd-framework/bdf-server/lib/middleware/apollo.auth.middleware.interface";
import { KovaiSessionContext } from "../model/common.model";

/**
 * Open auth for the demo: every request is allowed.
 * The caller names itself in the x-actor header (an agent such as "order-manager", "drone-watch" or "Drone_004"),
 * which the resolvers can log. created_by / updated_by stay empty because the base entity stores them as uuid.
 * Swap this for a BaseRBACAuthMiddleWareV2 implementation (as in lmsp) when real users are needed.
 */
export class KovaiOpenAuthMiddleWare implements IApolloAuthMiddleWare<KovaiSessionContext> {
  public ParseSession(req: Request): KovaiSessionContext {
    const actor = req.headers["x-actor"];
    const context = new KovaiSessionContext();
    context.session_active = true;
    context.user_id = undefined;
    context.actor = typeof actor === "string" && actor.length > 0 ? actor : "system";
    return context;
  }

  public ValidateSession: AuthChecker<KovaiSessionContext, any> = () => {
    return true;
  };
}

// bde_kovai_data_resource_version: 1.0.0
