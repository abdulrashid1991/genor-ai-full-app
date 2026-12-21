import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { CreateTripRequest, TripFilter, TripListResponse, TripResponse, UpdateTripRequest } from "../bdp-kovai-data/model/trip.model";
import { TripRepository } from "../bdp-kovai-data/repository/trip.repository";

@Resolver()
export class TripResolver extends BDFBaseResolver {
    private repository: TripRepository;

    public constructor() {
        super();
        this.repository = new TripRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => TripResponse)
    @Authorized()
    public async CreateTrip(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateTripRequest
    ): Promise<TripResponse> {
        try {
            const response = new TripResponse();
            response.trip = await this.repository.CreateTrip(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[TripResolver][CreateTrip]-EXCEPTION", error);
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
    @Mutation(() => TripResponse)
    @Authorized()
    public async UpdateTrip(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateTripRequest
    ): Promise<TripResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.trip_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Trip ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateTrip(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Trip not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new TripResponse();
            response.trip = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[TripResolver][UpdateTrip]-EXCEPTION", error);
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
    @Mutation(() => TripResponse)
    @Authorized()
    public async DeleteTrip(
        @Ctx() context: KovaiSessionContext,
        @Arg("trip_id") trip_id: string
    ): Promise<TripResponse> {
        try {
            const deleted = await this.repository.DeleteTrip(trip_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Trip not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new TripResponse();
            response.message = "Trip deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[TripResolver][DeleteTrip]-EXCEPTION", error);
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
    @Query(() => TripResponse)
    @Authorized()
    public async GetTrip(
        @Ctx() context: KovaiSessionContext,
        @Arg("trip_id") trip_id: string
    ): Promise<TripResponse> {
        try {
            const found = await this.repository.GetTripById(trip_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Trip not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new TripResponse();
            response.trip = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[TripResolver][GetTrip]-EXCEPTION", error);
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
    @Query(() => TripListResponse, { nullable: true })
    @Authorized()
    public async SearchTrip(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: TripFilter
    ): Promise<TripListResponse> {
        try {
            const result = await this.repository.SearchTrip(filter);
            const response = new TripListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[TripResolver][SearchTrip]-EXCEPTION", error);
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
