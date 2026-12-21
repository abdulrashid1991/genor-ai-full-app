import { gql } from "@apollo/client";
import applicationClient from "@app/apollo/client";
import type {
  CreateDeliveryOrderRequest,
  CreateDroneRequest,
  DeliveryOrder,
  DeliveryOrderFilter,
  Drone,
  DroneFilter,
  DroneRule,
  DroneWatchAudit,
  DroneWatchAuditFilter,
  ListResponse,
  Mission,
  MissionFilter,
  OrderRule,
  UpdateDroneRuleRequest,
  UpdateOrderRuleRequest,
} from "../types";

// ---------- Field sets (entity columns) ----------
const DRONE_FIELDS = `drone_id drone_name drone_type capacity_kg speed discharge_rate battery_percent status pos_x pos_y last_tick active version created_at updated_at`;
const DELIVERY_ORDER_FIELDS = `delivery_order_id order_ref raw_input structured_json parse_status category mass_kg dest_x dest_y request_tick status received_at dispatched_at in_flight_at returned_at completed_at rejected_at return_reason reject_reason active version created_at updated_at`;
const MISSION_FIELDS = `mission_id mission_name sim_mission_id dataset status drone_count order_count seed max_ticks current_tick weather deliveries crashes distance_traveled battery_used efficiency_score started_at ended_at active version created_at updated_at`;
const AUDIT_FIELDS = `drone_watch_audit_id mission_id drone_id delivery_order_id order_assignment_id tick stage requested_action request_json crash_probability llm_reason rule_results mandatory_passed verdict verdict_source failed_rule_code reason created_at`;
const ORDER_RULE_FIELDS = `order_rule_id rule_code rule_name description rule_kind category score drone_type max_mass_kg max_distance max_stops max_detour max_angle sort_order enabled active version`;
const DRONE_RULE_FIELDS = `drone_rule_id rule_code rule_name description stage mandatory drone_type threshold on_fail sort_order enabled active version`;
const LIST_META = `status error message pagination { page_number item_count total_count }`;

// ---------- Documents ----------
export const SEARCH_DRONE = gql`
  query SearchDrone($drone_name: String, $drone_type: DroneType, $status: DroneStatus, $pagination: PaginationFilter) {
    SearchDrone(drone_name: $drone_name, drone_type: $drone_type, status: $status, pagination: $pagination) {
      ${LIST_META} items { ${DRONE_FIELDS} }
    }
  }
`;

export const SEARCH_DELIVERY_ORDER = gql`
  query SearchDeliveryOrder($order_ref: String, $category: OrderCategory, $status: DeliveryOrderStatus, $request_tick_to: Int, $pagination: PaginationFilter) {
    SearchDeliveryOrder(order_ref: $order_ref, category: $category, status: $status, request_tick_to: $request_tick_to, pagination: $pagination) {
      ${LIST_META} items { ${DELIVERY_ORDER_FIELDS} }
    }
  }
`;

export const SEARCH_MISSION = gql`
  query SearchMission($mission_name: String, $status: MissionStatus, $pagination: PaginationFilter) {
    SearchMission(mission_name: $mission_name, status: $status, pagination: $pagination) {
      ${LIST_META} items { ${MISSION_FIELDS} }
    }
  }
`;

export const SEARCH_DRONE_WATCH_AUDIT = gql`
  query SearchDroneWatchAudit($mission_id: String, $drone_id: String, $stage: RuleStage, $verdict: WatchVerdict, $tick_from: Int, $tick_to: Int, $pagination: PaginationFilter) {
    SearchDroneWatchAudit(mission_id: $mission_id, drone_id: $drone_id, stage: $stage, verdict: $verdict, tick_from: $tick_from, tick_to: $tick_to, pagination: $pagination) {
      ${LIST_META} items { ${AUDIT_FIELDS} }
    }
  }
`;

export const SEARCH_ORDER_RULE = gql`
  query SearchOrderRule($pagination: PaginationFilter) {
    SearchOrderRule(pagination: $pagination) { ${LIST_META} items { ${ORDER_RULE_FIELDS} } }
  }
`;

export const SEARCH_DRONE_RULE = gql`
  query SearchDroneRule($pagination: PaginationFilter) {
    SearchDroneRule(pagination: $pagination) { ${LIST_META} items { ${DRONE_RULE_FIELDS} } }
  }
`;

export const UPDATE_ORDER_RULE = gql`
  mutation UpdateOrderRule($update_request: UpdateOrderRuleRequest!) {
    UpdateOrderRule(update_request: $update_request) { status error message order_rule { ${ORDER_RULE_FIELDS} } }
  }
`;

export const UPDATE_DRONE_RULE = gql`
  mutation UpdateDroneRule($update_request: UpdateDroneRuleRequest!) {
    UpdateDroneRule(update_request: $update_request) { status error message drone_rule { ${DRONE_RULE_FIELDS} } }
  }
`;

export const CREATE_DRONE = gql`
  mutation CreateDrone($create_request: CreateDroneRequest!) {
    CreateDrone(create_request: $create_request) { status error message drone { ${DRONE_FIELDS} } }
  }
`;

export const BULK_CREATE_DRONE = gql`
  mutation BulkCreateDrone($create_request: BulkCreateDroneRequest!) {
    BulkCreateDrone(create_request: $create_request) { status error message items { ${DRONE_FIELDS} } }
  }
`;

export const CREATE_DELIVERY_ORDER = gql`
  mutation CreateDeliveryOrder($create_request: CreateDeliveryOrderRequest!) {
    CreateDeliveryOrder(create_request: $create_request) { status error message delivery_order { ${DELIVERY_ORDER_FIELDS} } }
  }
`;

// ---------- Calls ----------
const ALL = { items_per_page: 1000, page_number: 1 };

async function search<T>(query: any, field: string, variables: object = {}): Promise<ListResponse<T>> {
  const { data } = await applicationClient.query<any>({
    query,
    variables: { pagination: ALL, ...variables },
    fetchPolicy: "network-only",
  });
  const result = data?.[field];
  return { ...result, items: result?.items ?? [] };
}

async function mutate<T>(mutation: any, field: string, entity: string, variables: object): Promise<T> {
  const { data } = await applicationClient.mutate<any>({ mutation, variables });
  const result = data?.[field];
  if (!result?.[entity]) throw new Error(result?.message || result?.error || `${field} failed`);
  return result[entity] as T;
}

export const graphqlApi = {
  searchDrones: (filter: DroneFilter = {}) => search<Drone>(SEARCH_DRONE, "SearchDrone", filter),
  searchDeliveryOrders: (filter: DeliveryOrderFilter = {}) =>
    search<DeliveryOrder>(SEARCH_DELIVERY_ORDER, "SearchDeliveryOrder", filter),
  searchMissions: (filter: MissionFilter = {}) => search<Mission>(SEARCH_MISSION, "SearchMission", filter),
  searchDroneWatchAudits: (filter: DroneWatchAuditFilter = {}) =>
    search<DroneWatchAudit>(SEARCH_DRONE_WATCH_AUDIT, "SearchDroneWatchAudit", filter),
  searchOrderRules: () => search<OrderRule>(SEARCH_ORDER_RULE, "SearchOrderRule"),
  searchDroneRules: () => search<DroneRule>(SEARCH_DRONE_RULE, "SearchDroneRule"),
  createDrone: (create_request: CreateDroneRequest) => mutate<Drone>(CREATE_DRONE, "CreateDrone", "drone", { create_request }),
  bulkCreateDrones: (drones: CreateDroneRequest[]) => mutate<Drone[]>(BULK_CREATE_DRONE, "BulkCreateDrone", "items", { create_request: { drones } }),
  createDeliveryOrder: (create_request: CreateDeliveryOrderRequest) =>
    mutate<DeliveryOrder>(CREATE_DELIVERY_ORDER, "CreateDeliveryOrder", "delivery_order", { create_request }),
  updateOrderRule: (update_request: UpdateOrderRuleRequest) =>
    mutate<OrderRule>(UPDATE_ORDER_RULE, "UpdateOrderRule", "order_rule", { update_request }),
  updateDroneRule: (update_request: UpdateDroneRuleRequest) =>
    mutate<DroneRule>(UPDATE_DRONE_RULE, "UpdateDroneRule", "drone_rule", { update_request }),
};
