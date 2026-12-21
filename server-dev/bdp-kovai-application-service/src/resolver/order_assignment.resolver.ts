import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { CreateOrderAssignmentRequest, OrderAssignmentFilter, OrderAssignmentListResponse, OrderAssignmentResponse, UpdateOrderAssignmentRequest } from "../bdp-kovai-data/model/order_assignment.model";
import { OrderAssignmentRepository } from "../bdp-kovai-data/repository/order_assignment.repository";

@Resolver()
export class OrderAssignmentResolver extends BDFBaseResolver {
    private repository: OrderAssignmentRepository;

    public constructor() {
        super();
        this.repository = new OrderAssignmentRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => OrderAssignmentResponse)
    @Authorized()
    public async CreateOrderAssignment(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateOrderAssignmentRequest
    ): Promise<OrderAssignmentResponse> {
        try {
            const response = new OrderAssignmentResponse();
            response.order_assignment = await this.repository.CreateOrderAssignment(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderAssignmentResolver][CreateOrderAssignment]-EXCEPTION", error);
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
    @Mutation(() => OrderAssignmentResponse)
    @Authorized()
    public async UpdateOrderAssignment(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateOrderAssignmentRequest
    ): Promise<OrderAssignmentResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.order_assignment_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order assignment ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateOrderAssignment(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order assignment not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderAssignmentResponse();
            response.order_assignment = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderAssignmentResolver][UpdateOrderAssignment]-EXCEPTION", error);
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
    @Mutation(() => OrderAssignmentResponse)
    @Authorized()
    public async DeleteOrderAssignment(
        @Ctx() context: KovaiSessionContext,
        @Arg("order_assignment_id") order_assignment_id: string
    ): Promise<OrderAssignmentResponse> {
        try {
            const deleted = await this.repository.DeleteOrderAssignment(order_assignment_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order assignment not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderAssignmentResponse();
            response.message = "Order assignment deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderAssignmentResolver][DeleteOrderAssignment]-EXCEPTION", error);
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
    @Query(() => OrderAssignmentResponse)
    @Authorized()
    public async GetOrderAssignment(
        @Ctx() context: KovaiSessionContext,
        @Arg("order_assignment_id") order_assignment_id: string
    ): Promise<OrderAssignmentResponse> {
        try {
            const found = await this.repository.GetOrderAssignmentById(order_assignment_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order assignment not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new OrderAssignmentResponse();
            response.order_assignment = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderAssignmentResolver][GetOrderAssignment]-EXCEPTION", error);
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
    @Query(() => OrderAssignmentListResponse, { nullable: true })
    @Authorized()
    public async SearchOrderAssignment(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: OrderAssignmentFilter
    ): Promise<OrderAssignmentListResponse> {
        try {
            const result = await this.repository.SearchOrderAssignment(filter);
            const response = new OrderAssignmentListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[OrderAssignmentResolver][SearchOrderAssignment]-EXCEPTION", error);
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
