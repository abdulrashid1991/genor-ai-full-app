import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { BulkCreateDeliveryOrderRequest, CreateDeliveryOrderRequest, DeliveryOrderFilter, DeliveryOrderListResponse, DeliveryOrderResponse, UpdateDeliveryOrderRequest } from "../bdp-kovai-data/model/delivery_order.model";
import { DeliveryOrderRepository } from "../bdp-kovai-data/repository/delivery_order.repository";

@Resolver()
export class DeliveryOrderResolver extends BDFBaseResolver {
    private repository: DeliveryOrderRepository;

    public constructor() {
        super();
        this.repository = new DeliveryOrderRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => DeliveryOrderResponse)
    @Authorized()
    public async CreateDeliveryOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateDeliveryOrderRequest
    ): Promise<DeliveryOrderResponse> {
        try {
            const existing = await this.repository.GetDeliveryOrderByRef(create_request.order_ref);
            if (!Utils.IsNull(existing)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Order ref already exists",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DeliveryOrderResponse();
            response.delivery_order = await this.repository.CreateDeliveryOrder(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DeliveryOrderResolver][CreateDeliveryOrder]-EXCEPTION", error);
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
    /** Creates the rows whose order_ref is not stored yet and skips the rest, so the same load can be run again. */
    @Mutation(() => DeliveryOrderListResponse)
    @Authorized()
    public async BulkCreateDeliveryOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: BulkCreateDeliveryOrderRequest
    ): Promise<DeliveryOrderListResponse> {
        try {
            const toCreate: CreateDeliveryOrderRequest[] = [];
            for (const item of create_request.delivery_orders) {
                const existing = await this.repository.GetDeliveryOrderByRef(item.order_ref);
                if (Utils.IsNull(existing) && !toCreate.some((x) => x.order_ref === item.order_ref)) {
                    toCreate.push(item);
                }
            }

            const response = new DeliveryOrderListResponse();
            response.items = await this.repository.BulkCreateDeliveryOrder(toCreate, context.user_id);
            response.message = `Created ${toCreate.length}, skipped ${create_request.delivery_orders.length - toCreate.length} already stored`;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DeliveryOrderResolver][BulkCreateDeliveryOrder]-EXCEPTION", error);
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
    @Mutation(() => DeliveryOrderResponse)
    @Authorized()
    public async UpdateDeliveryOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateDeliveryOrderRequest
    ): Promise<DeliveryOrderResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.delivery_order_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Delivery order ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateDeliveryOrder(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Delivery order not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DeliveryOrderResponse();
            response.delivery_order = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DeliveryOrderResolver][UpdateDeliveryOrder]-EXCEPTION", error);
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
    @Mutation(() => DeliveryOrderResponse)
    @Authorized()
    public async DeleteDeliveryOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("delivery_order_id") delivery_order_id: string
    ): Promise<DeliveryOrderResponse> {
        try {
            const deleted = await this.repository.DeleteDeliveryOrder(delivery_order_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Delivery order not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DeliveryOrderResponse();
            response.message = "Delivery order deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DeliveryOrderResolver][DeleteDeliveryOrder]-EXCEPTION", error);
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
    @Query(() => DeliveryOrderResponse)
    @Authorized()
    public async GetDeliveryOrder(
        @Ctx() context: KovaiSessionContext,
        @Arg("delivery_order_id") delivery_order_id: string
    ): Promise<DeliveryOrderResponse> {
        try {
            const found = await this.repository.GetDeliveryOrderById(delivery_order_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Delivery order not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DeliveryOrderResponse();
            response.delivery_order = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DeliveryOrderResolver][GetDeliveryOrder]-EXCEPTION", error);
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
    @Query(() => DeliveryOrderListResponse, { nullable: true })
    @Authorized()
    public async SearchDeliveryOrder(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: DeliveryOrderFilter
    ): Promise<DeliveryOrderListResponse> {
        try {
            const result = await this.repository.SearchDeliveryOrder(filter);
            const response = new DeliveryOrderListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DeliveryOrderResolver][SearchDeliveryOrder]-EXCEPTION", error);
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
