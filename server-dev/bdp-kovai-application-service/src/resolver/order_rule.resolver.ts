import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext, OrderRuleKind } from "../bdp-kovai-data/model/common.model";
import { CreateOrderRuleRequest, OrderRuleFilter, OrderRuleListResponse, OrderRuleResponse, UpdateOrderRuleRequest } from "../bdp-kovai-data/model/order_rule.model";
import { OrderRuleRepository } from "../bdp-kovai-data/repository/order_rule.repository";

@Resolver()
export class OrderRuleResolver extends BDFBaseResolver {
    private repository: OrderRuleRepository;

    public constructor() {
        super();
        this.repository = new OrderRuleRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => OrderRuleResponse)
    @Authorized()
    public async CreateOrderRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateOrderRuleRequest
    ): Promise<OrderRuleResponse> {
        try {
            const existing = await this.repository.GetOrderRuleByCode(create_request.rule_code);
            if (!Utils.IsNull(existing)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Rule code already exists",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            if (create_request.rule_kind === OrderRuleKind.CategoryScore && (Utils.IsNull(create_request.category) || Utils.IsNull(create_request.score))) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "A CategoryScore rule needs a category and a score",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }
            if (create_request.rule_kind === OrderRuleKind.DroneCapability && (Utils.IsNull(create_request.drone_type) || Utils.IsNull(create_request.max_mass_kg) || Utils.IsNull(create_request.max_distance))) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "A DroneCapability rule needs a drone type, a max mass and a max distance",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderRuleResponse();
            response.order_rule = await this.repository.CreateOrderRule(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderRuleResolver][CreateOrderRule]-EXCEPTION", error);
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
    @Mutation(() => OrderRuleResponse)
    @Authorized()
    public async UpdateOrderRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateOrderRuleRequest
    ): Promise<OrderRuleResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.order_rule_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order rule ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateOrderRule(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order rule not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderRuleResponse();
            response.order_rule = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderRuleResolver][UpdateOrderRule]-EXCEPTION", error);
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
    @Mutation(() => OrderRuleResponse)
    @Authorized()
    public async DeleteOrderRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("order_rule_id") order_rule_id: string
    ): Promise<OrderRuleResponse> {
        try {
            const deleted = await this.repository.DeleteOrderRule(order_rule_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order rule not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderRuleResponse();
            response.message = "Order rule deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderRuleResolver][DeleteOrderRule]-EXCEPTION", error);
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
    @Query(() => OrderRuleResponse)
    @Authorized()
    public async GetOrderRule(
        @Ctx() context: KovaiSessionContext,
        @Arg("order_rule_id") order_rule_id: string
    ): Promise<OrderRuleResponse> {
        try {
            const found = await this.repository.GetOrderRuleById(order_rule_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order rule not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderRuleResponse();
            response.order_rule = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderRuleResolver][GetOrderRule]-EXCEPTION", error);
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
    @Query(() => OrderRuleListResponse, { nullable: true })
    @Authorized()
    public async SearchOrderRule(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: OrderRuleFilter
    ): Promise<OrderRuleListResponse> {
        try {
            const result = await this.repository.SearchOrderRule(filter);
            const response = new OrderRuleListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderRuleResolver][SearchOrderRule]-EXCEPTION", error);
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
