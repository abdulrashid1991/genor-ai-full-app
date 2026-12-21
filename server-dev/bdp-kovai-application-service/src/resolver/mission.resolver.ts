import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { CreateMissionRequest, MissionFilter, MissionListResponse, MissionResponse, UpdateMissionRequest } from "../bdp-kovai-data/model/mission.model";
import { MissionRepository } from "../bdp-kovai-data/repository/mission.repository";

@Resolver()
export class MissionResolver extends BDFBaseResolver {
    private repository: MissionRepository;

    public constructor() {
        super();
        this.repository = new MissionRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => MissionResponse)
    @Authorized()
    public async CreateMission(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateMissionRequest
    ): Promise<MissionResponse> {
        try {
            const response = new MissionResponse();
            response.mission = await this.repository.CreateMission(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionResolver][CreateMission]-EXCEPTION", error);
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
    @Mutation(() => MissionResponse)
    @Authorized()
    public async UpdateMission(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateMissionRequest
    ): Promise<MissionResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.mission_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateMission(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionResponse();
            response.mission = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionResolver][UpdateMission]-EXCEPTION", error);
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
    /** Soft delete: sets active to false. */
    @Mutation(() => MissionResponse)
    @Authorized()
    public async DeleteMission(
        @Ctx() context: KovaiSessionContext,
        @Arg("mission_id") mission_id: string
    ): Promise<MissionResponse> {
        try {
            const deleted = await this.repository.DeleteMission(mission_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionResponse();
            response.message = "Mission deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionResolver][DeleteMission]-EXCEPTION", error);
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
    @Query(() => MissionResponse)
    @Authorized()
    public async GetMission(
        @Ctx() context: KovaiSessionContext,
        @Arg("mission_id") mission_id: string
    ): Promise<MissionResponse> {
        try {
            const found = await this.repository.GetMissionById(mission_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionResponse();
            response.mission = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionResolver][GetMission]-EXCEPTION", error);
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
    @Query(() => MissionListResponse, { nullable: true })
    @Authorized()
    public async SearchMission(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: MissionFilter
    ): Promise<MissionListResponse> {
        try {
            const result = await this.repository.SearchMission(filter);
            const response = new MissionListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionResolver][SearchMission]-EXCEPTION", error);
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
