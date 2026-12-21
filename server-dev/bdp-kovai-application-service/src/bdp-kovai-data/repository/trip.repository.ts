import { IPaginationResult } from "@bd-framework/bdf-data";
import { Trip } from "../entity/trip.entity";
import { CreateTripRequest, TripFilter, UpdateTripRequest } from "../model/trip.model";
import { KovaiBaseRepository } from "./kovai_base.repository";

export class TripRepository extends KovaiBaseRepository<Trip> {
  constructor() {
    super(Trip, "trip_id");
  }

  async CreateTrip(createReq: CreateTripRequest, user_id: string = undefined): Promise<Trip> {
    return await this.CreateEntity(createReq, user_id);
  }

  async UpdateTrip(updateReq: UpdateTripRequest, user_id: string = undefined): Promise<Trip> {
    return await this.UpdateEntity(updateReq.trip_id, updateReq, user_id);
  }

  async DeleteTrip(trip_id: string, user_id: string = undefined): Promise<boolean> {
    return await this.SoftDeleteEntity(trip_id, user_id);
  }

  async GetTripById(trip_id: string): Promise<Trip> {
    return await this.GetEntityById(trip_id);
  }

  async SearchTrip(filter: TripFilter): Promise<IPaginationResult<Trip>> {
    return await this.SearchEntity(filter, [{ field: "trip_id" }, { field: "mission_id" }, { field: "drone_id" }, { field: "status" }], "planned_tick DESC, created_at DESC");
  }
}

// bde_kovai_data_resource_version: 1.0.0
