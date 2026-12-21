import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { CreateMissionOrderRequest, MissionOrderFilter, MissionOrderListResponse, MissionOrderResponse, UpdateMissionOrderRequest } from "../bdp-kovai-data/model/mission_order.model";
import { MissionOrderRepository } from "../bdp-kovai-data/repository/mission_order.repository";

@Resolver()
export class MissionOrderResolver extends BDFBaseResolver {
    private repository: MissionOrderRepository;

    public constructor() {
        super();
        this.repository = new MissionOrderRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => MissionOrderResponse)
    @Authorized()
    public async CreateMissionOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateMissionOrderRequest
    ): Promise<MissionOrderResponse> {
        try {
            const existing = await this.repository.GetMissionOrder(create_request.mission_id, create_request.delivery_order_id);
            if (!Utils.IsNull(existing)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "This delivery order is already in this mission",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionOrderResponse();
            response.mission_order = await this.repository.CreateMissionOrder(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionOrderResolver][CreateMissionOrder]-EXCEPTION", error);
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
    @Mutation(() => MissionOrderResponse)
    @Authorized()
    public async UpdateMissionOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateMissionOrderRequest
    ): Promise<MissionOrderResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.mission_order_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission order ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateMissionOrder(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission order not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionOrderResponse();
            response.mission_order = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionOrderResolver][UpdateMissionOrder]-EXCEPTION", error);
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
    @Mutation(() => MissionOrderResponse)
    @Authorized()
    public async DeleteMissionOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("mission_order_id") mission_order_id: string
    ): Promise<MissionOrderResponse> {
        try {
            const deleted = await this.repository.DeleteMissionOrder(mission_order_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission order not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionOrderResponse();
            response.message = "Mission order deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionOrderResolver][DeleteMissionOrder]-EXCEPTION", error);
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
    @Query(() => MissionOrderResponse)
    @Authorized()
    public async GetMissionOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("mission_order_id") mission_order_id: string
    ): Promise<MissionOrderResponse> {
        try {
            const found = await this.repository.GetMissionOrderById(mission_order_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Mission order not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new MissionOrderResponse();
            response.mission_order = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionOrderResolver][GetMissionOrder]-EXCEPTION", error);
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
    @Query(() => MissionOrderListResponse, { nullable: true })
    @Authorized()
    public async SearchMissionOrder(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: MissionOrderFilter
    ): Promise<MissionOrderListResponse> {
        try {
            const result = await this.repository.SearchMissionOrder(filter);
            const response = new MissionOrderListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[MissionOrderResolver][SearchMissionOrder]-EXCEPTION", error);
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
