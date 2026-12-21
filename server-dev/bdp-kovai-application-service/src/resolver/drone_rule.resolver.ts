import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { CreateDroneRuleRequest, DroneRuleFilter, DroneRuleListResponse, DroneRuleResponse, UpdateDroneRuleRequest } from "../bdp-kovai-data/model/drone_rule.model";
import { DroneRuleRepository } from "../bdp-kovai-data/repository/drone_rule.repository";

@Resolver()
export class DroneRuleResolver extends BDFBaseResolver {
    private repository: DroneRuleRepository;

    public constructor() {
        super();
        this.repository = new DroneRuleRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => DroneRuleResponse)
    @Authorized()
    public async CreateDroneRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateDroneRuleRequest
    ): Promise<DroneRuleResponse> {
        try {
            const existing = await this.repository.GetDroneRuleByCode(create_request.rule_code);
            if (!Utils.IsNull(existing)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Rule code already exists",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneRuleResponse();
            response.drone_rule = await this.repository.CreateDroneRule(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneRuleResolver][CreateDroneRule]-EXCEPTION", error);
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
    @Mutation(() => DroneRuleResponse)
    @Authorized()
    public async UpdateDroneRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateDroneRuleRequest
    ): Promise<DroneRuleResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.drone_rule_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone rule ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateDroneRule(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone rule not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneRuleResponse();
            response.drone_rule = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneRuleResolver][UpdateDroneRule]-EXCEPTION", error);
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
    @Mutation(() => DroneRuleResponse)
    @Authorized()
    public async DeleteDroneRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("drone_rule_id") drone_rule_id: string
    ): Promise<DroneRuleResponse> {
        try {
            const deleted = await this.repository.DeleteDroneRule(drone_rule_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone rule not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneRuleResponse();
            response.message = "Drone rule deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneRuleResolver][DeleteDroneRule]-EXCEPTION", error);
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
    @Query(() => DroneRuleResponse)
    @Authorized()
    public async GetDroneRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("drone_rule_id") drone_rule_id: string
    ): Promise<DroneRuleResponse> {
        try {
            const found = await this.repository.GetDroneRuleById(drone_rule_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone rule not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneRuleResponse();
            response.drone_rule = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneRuleResolver][GetDroneRule]-EXCEPTION", error);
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
    @Query(() => DroneRuleListResponse, { nullable: true })
    @Authorized()
    public async SearchDroneRule(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: DroneRuleFilter
    ): Promise<DroneRuleListResponse> {
        try {
            const result = await this.repository.SearchDroneRule(filter);
            const response = new DroneRuleListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneRuleResolver][SearchDroneRule]-EXCEPTION", error);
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
