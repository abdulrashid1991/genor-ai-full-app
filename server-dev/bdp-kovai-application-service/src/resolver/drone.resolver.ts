import { Arg, Args, Authorized, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { ResponseStatus, Utils } from "@bd-framework/bdf-core";
import { BDFBaseResolver, BDFServerErrorCode } from "@bd-framework/bdf-server";
import { KovaiSessionContext } from "../bdp-kovai-data/model/common.model";
import { BulkCreateDroneRequest, CreateDroneRequest, DroneFilter, DroneListResponse, DroneResponse, UpdateDroneRequest } from "../bdp-kovai-data/model/drone.model";
import { DroneRepository } from "../bdp-kovai-data/repository/drone.repository";

@Resolver()
export class DroneResolver extends BDFBaseResolver {
    private repository: DroneRepository;

    public constructor() {
        super();
        this.repository = new DroneRepository();
    }

    // bde_kovai_api_gateway_resolver_method_version: 1.0.0
    @Mutation(() => DroneResponse)
    @Authorized()
    public async CreateDrone(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: CreateDroneRequest
    ): Promise<DroneResponse> {
        try {
            const existing = await this.repository.GetDroneByName(create_request.drone_name);
            if (!Utils.IsNull(existing)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone name already exists",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneResponse();
            response.drone = await this.repository.CreateDrone(create_request, context.user_id);
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneResolver][CreateDrone]-EXCEPTION", error);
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
    /** Creates the rows whose drone_name is not stored yet and skips the rest, so the same load can be run again. */
    @Mutation(() => DroneListResponse)
    @Authorized()
    public async BulkCreateDrone(
        @Ctx() context: KovaiSessionContext,
        @Arg("create_request") create_request: BulkCreateDroneRequest
    ): Promise<DroneListResponse> {
        try {
            const toCreate: CreateDroneRequest[] = [];
            for (const item of create_request.drones) {
                const existing = await this.repository.GetDroneByName(item.drone_name);
                if (Utils.IsNull(existing) && !toCreate.some((x) => x.drone_name === item.drone_name)) {
                    toCreate.push(item);
                }
            }

            const response = new DroneListResponse();
            response.items = await this.repository.BulkCreateDrone(toCreate, context.user_id);
            response.message = `Created ${toCreate.length}, skipped ${create_request.drones.length - toCreate.length} already stored`;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneResolver][BulkCreateDrone]-EXCEPTION", error);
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
    @Mutation(() => DroneResponse)
    @Authorized()
    public async UpdateDrone(
        @Ctx() context: KovaiSessionContext,
        @Arg("update_request") update_request: UpdateDroneRequest
    ): Promise<DroneResponse> {
        try {
            if (Utils.IsNullOrEmpty(update_request.drone_id)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone ID is required",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const updated = await this.repository.UpdateDrone(update_request, context.user_id);
            if (Utils.IsNull(updated)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneResponse();
            response.drone = updated;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneResolver][UpdateDrone]-EXCEPTION", error);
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
    @Mutation(() => DroneResponse)
    @Authorized()
    public async DeleteDrone(
        @Ctx() context: KovaiSessionContext,
        @Arg("drone_id") drone_id: string
    ): Promise<DroneResponse> {
        try {
            const deleted = await this.repository.DeleteDrone(drone_id, context.user_id);
            if (!deleted) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneResponse();
            response.message = "Drone deleted";
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneResolver][DeleteDrone]-EXCEPTION", error);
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
    @Query(() => DroneResponse)
    @Authorized()
    public async GetDrone(
        @Ctx() context: KovaiSessionContext,
        @Arg("drone_id") drone_id: string
    ): Promise<DroneResponse> {
        try {
            const found = await this.repository.GetDroneById(drone_id);
            if (Utils.IsNull(found)) {
                throw this.errorResponse<BDFServerErrorCode>(
                    "Drone not found",
                    BDFServerErrorCode.BAD_USER_INPUT
                );
            }

            const response = new DroneResponse();
            response.drone = found;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneResolver][GetDrone]-EXCEPTION", error);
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
    @Query(() => DroneListResponse, { nullable: true })
    @Authorized()
    public async SearchDrone(
        @Ctx() context: KovaiSessionContext,
        @Args() filter: DroneFilter
    ): Promise<DroneListResponse> {
        try {
            const result = await this.repository.SearchDrone(filter);
            const response = new DroneListResponse();
            response.items = result.items;
            response.pagination = result.pagination_response;
            response.status = ResponseStatus.Success;
            response.error = "";
            return response;
        } catch (error: any) {
            console.log("[DroneResolver][SearchDrone]-EXCEPTION", error);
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
