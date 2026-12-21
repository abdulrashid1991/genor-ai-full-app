import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { CreateDroneWatchAuditRequest, DroneWatchAuditFilter, DroneWatchAuditListResponse, DroneWatchAuditResponse } from "../bdp-kovai-data/model/drone_watch_audit.model";
import { DroneWatchAuditRepository } from "../bdp-kovai-data/repository/drone_watch_audit.repository";

@Resolver()
export class DroneWatchAuditResolver extends BDFBaseResolver {
    private repository: DroneWatchAuditRepository;

    public constructor() {
        super();
        this.repository = new DroneWatchAuditRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => DroneWatchAuditResponse)
    @Authorized()
    public async CreateDroneWatchAudit(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateDroneWatchAuditRequest
    ): Promise<DroneWatchAuditResponse> {
        try {
            const response = new DroneWatchAuditResponse();
            response.drone_watch_audit = await this.repository.CreateDroneWatchAudit(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneWatchAuditResolver][CreateDroneWatchAudit]-EXCEPTION", error);
            if (error.extensions) {
                throw error;
            }
            throw this.errorResponse<BDFServerErrorCode>(
                error.message || "An unexpected error occurred",
                BDFServerErrorCode.INTERNAL_SERVER_ERROR
            );
        }
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Query(() => DroneWatchAuditResponse)
    @Authorized()
    public async GetDroneWatchAudit(
        @Ctx() context: KovaiSessionContext,
        @Arg("drone_watch_audit_id") drone_watch_audit_id: string
    ): Promise<DroneWatchAuditResponse> {
        try {
            const found = await this.repository.GetDroneWatchAuditById(drone_watch_audit_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone watch audit not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneWatchAuditResponse();
            response.drone_watch_audit = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneWatchAuditResolver][GetDroneWatchAudit]-EXCEPTION", error);
            if (error.extensions) {
                throw error;
            }
            throw this.errorResponse<BDFServerErrorCode>(
                error.message || "An unexpected error occurred",
                BDFServerErrorCode.INTERNAL_SERVER_ERROR
            );
        }
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Query(() => DroneWatchAuditListResponse, { nullable: true })
    @Authorized()
    public async SearchDroneWatchAudit(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: DroneWatchAuditFilter
    ): Promise<DroneWatchAuditListResponse> {
        try {
            const result = await this.repository.SearchDroneWatchAudit(filter);
            const response = new DroneWatchAuditListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneWatchAuditResolver][SearchDroneWatchAudit]-EXCEPTION", error);
            if (error.extensions) {
                throw error;
            }
            throw this.errorResponse<BDFServerErrorCode>(
                error.message || "An unexpected error occurred",
                BDFServerErrorCode.INTERNAL_SERVER_ERROR
            );
        }
    }
}

// bde_kovai_api_gateway_version: 1.0.0
