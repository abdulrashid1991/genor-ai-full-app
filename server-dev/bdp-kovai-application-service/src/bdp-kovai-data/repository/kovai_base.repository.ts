import { Utils } from "@bd-framework/bdf-core";
import { BDFBaseEntity, BDFBaseRepository, CommonSearchFilter, IPaginationResult, TypeOrmSearchFilterQuery } from "@bd-framework/bdf-data";
import { EntityTarget } from "typeorm";

export type FilterOperator = "eq" | "ilike" | "gte" | "lte";

/** Maps one filter field to a column and how it is compared. column defaults to the filter field's name. */
export interface FilterSpec<FILTER> {
  field: keyof FILTER & string;
  column?: string;
  op?: FilterOperator;
}

/**
 * Shared CRUD for the Kovai tables, following the lmsp repository pattern
 * (OnEntityCreated / OnEntityUpdated, soft delete through active, paginated search with a hand-built WHERE).
 */
export abstract class KovaiBaseRepository<T extends BDFBaseEntity> extends BDFBaseRepository<T> {
  protected constructor(target: EntityTarget<T>, protected readonly idColumn: keyof T & string, private readonly auditEnabled: boolean = false) {
    super(target);
  }

  async InitTable(): Promise<any> {
    if (this.auditEnabled) {
      return await this.InitAuditLogs();
    }
    return undefined;
  }

  protected async CreateEntity(createReq: object, user_id: string = undefined): Promise<T> {
    const entity = this.mRepository.create(createReq as any) as unknown as T;
    this.OnEntityCreated(entity, user_id);
    await this.mRepository.save(entity as any);
    this.OnEntityUpdated(entity, user_id);
    return await this.mRepository.save(entity as any);
  }

  /** Creates many rows in batched inserts instead of one round trip per row. */
  protected async CreateEntities(createReqs: object[], user_id: string = undefined): Promise<T[]> {
    if (createReqs.length === 0) {
      return [];
    }
    const entities = createReqs.map((createReq) => {
      const entity = this.mRepository.create(createReq as any) as unknown as T;
      this.OnEntityCreated(entity, user_id);
      this.OnEntityUpdated(entity, user_id);
      return entity;
    });
    return (await this.mRepository.save(entities as any, { chunk: 200 })) as unknown as T[];
  }

  /** Copies every field the request sets (not undefined) onto the row, except the id. */
  protected async UpdateEntity(id: string, updateReq: object, user_id: string = undefined): Promise<T> {
    const entity = await this.GetEntityById(id);
    if (Utils.IsNull(entity)) {
      return undefined;
    }
    Object.entries(updateReq).forEach(([key, value]) => {
      if (key !== this.idColumn && value !== undefined) {
        (entity as any)[key] = value;
      }
    });
    this.OnEntityUpdated(entity, user_id);
    return await this.mRepository.save(entity as any);
  }

  protected async SoftDeleteEntity(id: string, user_id: string = undefined): Promise<boolean> {
    const entity = await this.GetEntityById(id);
    if (Utils.IsNull(entity)) {
      return false;
    }
    (entity as any).active = false;
    this.OnEntityUpdated(entity, user_id);
    await this.mRepository.save(entity as any);
    return true;
  }

  /** Removes every row of the table for good. Returns how many. */
  async DeleteAll(): Promise<number> {
    const result = await this.mRepository.createQueryBuilder().delete().execute();
    return result.affected ?? 0;
  }

  async GetEntityById(id: string): Promise<T> {
    return await this.mRepository.findOne({ where: { [this.idColumn]: id } as any });
  }

  protected async SearchEntity<FILTER extends CommonSearchFilter>(filter: FILTER, specs: FilterSpec<FILTER>[], orderBy: string = "created_at DESC"): Promise<IPaginationResult<T>> {
    let query = "";
    const params: any[] = [];
    for (const spec of specs) {
      const value = (filter as any)[spec.field];
      if (value === undefined || value === null || (typeof value === "string" && Utils.IsNullOrEmpty(value))) {
        continue;
      }
      query += params.length > 0 ? " AND " : " WHERE ";
      const column = '"' + (spec.column || spec.field) + '"';
      switch (spec.op || "eq") {
        case "ilike":
          params.push("%" + value + "%");
          query += column + " ILIKE $" + params.length.toString();
          break;
        case "gte":
          params.push(value);
          query += column + " >= $" + params.length.toString();
          break;
        case "lte":
          params.push(value);
          query += column + " <= $" + params.length.toString();
          break;
        default:
          params.push(value);
          query += column + "=$" + params.length.toString();
      }
    }
    return await TypeOrmSearchFilterQuery.GetPaginatedResponse<T, T>(this, filter, query, params, undefined, undefined, orderBy);
  }
}

// bde_kovai_data_resource_version: 1.0.0
