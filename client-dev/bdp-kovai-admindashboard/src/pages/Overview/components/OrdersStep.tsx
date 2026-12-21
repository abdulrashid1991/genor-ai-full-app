import { useState } from "react";
import { toast } from "react-toastify";
import { Button, Text } from "@app/ui";
import { Download, Plus, Sparkles } from "lucide-react";
import DataTable from "@app/components/DataTable";
import FilterSelect, { fieldClass } from "@app/components/FilterSelect";
import NumberInput from "@app/components/NumberInput";
import Pill from "@app/components/Pill";
import { api, ORDER_CATEGORIES, type DeliveryOrder, type OrderCategory } from "@app/api";
import { nextOrderRef, orderView } from "@app/utils/order";
import { DATASET_OPTIONS, Popup, StepCard, labelClass, wide } from "./shared";

type OrderForm = { description: string; category: OrderCategory; mass: number | null; x: number | null; y: number | null; tick: number | null };
type GenerateForm = { count: number | null; max_mass_kg: number | null; max_distance: number | null; last_tick: number | null; notes: string };

interface Props {
  orders: DeliveryOrder[];
  loading: boolean;
  locked?: string;
  onChanged: () => void;
}

/** Step 3: the deliveries, filled by importing the simulator's orders, having the LLM write some, or adding one by hand. */
export default function OrdersStep({ orders, loading, locked, onChanged }: Props) {
  const [dataset, setDataset] = useState("full");
  const [category, setCategory] = useState("");
  const [popup, setPopup] = useState<"" | "import" | "generate" | "add">("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<OrderForm>({ description: "", category: "Standard", mass: 1, x: null, y: null, tick: 0 });
  const [gen, setGen] = useState<GenerateForm>({ count: 20, max_mass_kg: 5, max_distance: 15, last_tick: 30, notes: "" });
  const [genResult, setGenResult] = useState("");

  const views = orders.map(orderView);
  const rows = views.filter((o) => !category || o.category === category);

  /** Runs one action; closes the pop-up when it worked, unless it is the add form, which stays open for the next order. */
  const run = async (work: () => Promise<string>, keepOpen = false) => {
    setBusy(true);
    try {
      toast.success(await work());
      if (!keepOpen) setPopup("");
      onChanged();
    } catch (e: any) {
      toast.error(e.message || "That did not work");
    } finally {
      setBusy(false);
    }
  };

  const importOrders = () =>
    run(async () => {
      const res = await api.importSimData(dataset, "orders");
      return `${res.orders_created} orders imported`;
    });

  const generate = () => {
    if (!(gen.count! >= 1) || gen.count! > 200) return toast.error("Count must be 1 to 200");
    if (!(gen.max_mass_kg! > 0) || !(gen.max_distance! > 0) || gen.last_tick === null) return toast.error("Give the heaviest order, the farthest distance and the last tick");
    return run(async () => {
      const res = await api.generateOrders({ count: gen.count!, max_mass_kg: gen.max_mass_kg!, max_distance: gen.max_distance!, last_tick: gen.last_tick!, notes: gen.notes.trim() || undefined });
      const by = res.generated_by === "llm" ? `written by ${res.model || "the LLM"}` : res.generated_by === "random" ? "made at random" : "partly written by the LLM";
      setGenResult(`${res.orders_created} orders ${by} in ${(res.took_ms / 1000).toFixed(1)} s${res.note ? `. ${res.note}` : ""}`);
      return `${res.orders_created} orders generated`;
    });
  };

  const addProblem = !form.description.trim()
    ? "Describe the order"
    : !(form.mass! > 0)
      ? "Mass must be above 0"
      : form.x === null || form.y === null
        ? "Give the destination's x and y"
        : form.tick === null
          ? "Give the request tick (0 for the start)"
          : "";

  const add = () => {
    if (addProblem) return toast.error(addProblem);
    return run(async () => {
      const ref = nextOrderRef(orders);
      // The same row shape as the simulator's orders file, so the order manager parses it the same way.
      const raw = { order_id: ref, description: `[${form.category}] ${form.description.trim()}`, mass: String(form.mass), x: String(form.x), y: String(form.y), request_tick: String(form.tick) };
      await api.createDeliveryOrder({ order_ref: ref, raw_input: JSON.stringify(raw) });
      setForm({ ...form, description: "" });
      return `Order #${ref} added`;
    }, true);
  };

  const started = orders.length > 0;
  const cancel = (
    <Button variant="secondary" onClick={() => setPopup("")} className="h-9! px-3! rounded-md!">
      Close
    </Button>
  );

  return (
    <StepCard step={3} title="Deliveries" hint={loading ? "Loading..." : started ? `${orders.length} orders. Add more by hand, or clear in step 1 to start over.` : "Start by importing the simulator's orders or having the LLM write some."} locked={locked} testId="orders-step">
      <div className="flex! gap-1.5! flex-wrap! mb-3!" data-testid="order-summary">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`flex! items-center! gap-1.5! px-2.5! h-7! rounded-full! border! text-xs! ${category === "" ? "border-content! bg-surface-elevated!" : "border-border!"}`}
        >
          <span className="text-content-secondary!">Total</span>
          <b className="text-content!" data-testid="order-count-total">{views.length}</b>
          <span className="text-content-secondary!">· {views.reduce((sum, o) => sum + (o.mass ?? 0), 0).toFixed(1)} kg</span>
        </button>
        {ORDER_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(category === c ? "" : c)}
            className={`flex! items-center! gap-1.5! px-2! h-7! rounded-full! border! ${category === c ? "border-content! bg-surface-elevated!" : "border-border!"}`}
          >
            <Pill value={c} className="px-0! bg-transparent!" />
            <b className="text-xs! text-content!">{views.filter((o) => o.category === c).length}</b>
          </button>
        ))}
      </div>
      <div className="flex! gap-2! items-center! flex-wrap! mb-3!">
        <Button variant="accent" onClick={() => setPopup("import")} disabled={started} className="gap-2! h-9! px-3! rounded-md!" data-testid="open-import-orders">
          <Download className="w-4! h-4!" />
          Import
        </Button>
        <Text className="text-xs! text-content-secondary!">or</Text>
        <Button variant="accent" onClick={() => setPopup("generate")} disabled={started} className="gap-2! h-9! px-3! rounded-md!" data-testid="open-generate-orders">
          <Sparkles className="w-4! h-4!" />
          Generate with the LLM
        </Button>
        <Text className="text-xs! text-content-secondary!">then</Text>
        <Button variant="secondary" onClick={() => setPopup("add")} className="gap-2! h-9! px-3! rounded-md!" data-testid="open-add-order">
          <Plus className="w-4! h-4!" />
          Add an order
        </Button>
        {genResult && <Text className="text-xs! text-content-secondary!" data-testid="gen-result">{genResult}</Text>}
      </div>

      {popup === "import" && (
        <Popup
          title="Import orders"
          hint="Brings in the simulator's own orders."
          onClose={() => setPopup("")}
          testId="import-orders-popup"
          footer={
            <>
              {cancel}
              <Button variant="primary" onClick={importOrders} disabled={busy} className="h-9! px-4! rounded-md!" data-testid="import-orders-button">
                {busy ? "Importing..." : "Import orders"}
              </Button>
            </>
          }
        >
          <FilterSelect label="Dataset" value={dataset} options={DATASET_OPTIONS} onChange={setDataset} allLabel="" className={wide} />
        </Popup>
      )}

      {popup === "generate" && (
        <Popup
          title="Generate orders with the LLM"
          hint="Sonnet writes the orders within these limits. Twenty orders take about three seconds."
          onClose={() => setPopup("")}
          testId="generate-orders-popup"
          footer={
            <>
              {cancel}
              <Button variant="primary" onClick={generate} disabled={busy} className="h-9! px-4! rounded-md!" data-testid="generate-orders-button">
                {busy ? "Generating..." : `Generate ${gen.count ?? 0} orders`}
              </Button>
            </>
          }
        >
          <label className={labelClass}>
            How many (1 to 200)
            <NumberInput value={gen.count} integer onChange={(n) => setGen({ ...gen, count: n })} className={fieldClass} testId="gen-count" />
          </label>
          <label className={labelClass}>
            Heaviest order (kg)
            <NumberInput value={gen.max_mass_kg} onChange={(n) => setGen({ ...gen, max_mass_kg: n })} className={fieldClass} testId="gen-mass" />
          </label>
          <label className={labelClass}>
            Farthest from the hub (units)
            <NumberInput value={gen.max_distance} onChange={(n) => setGen({ ...gen, max_distance: n })} className={fieldClass} testId="gen-distance" />
          </label>
          <label className={labelClass}>
            Last request tick
            <NumberInput value={gen.last_tick} integer onChange={(n) => setGen({ ...gen, last_tick: n })} className={fieldClass} testId="gen-tick" />
          </label>
          <label className={`${labelClass} ${wide}`}>
            What the orders should be like (optional)
            <input value={gen.notes} onChange={(e) => setGen({ ...gen, notes: e.target.value })} className={fieldClass} placeholder="Mostly medical for hospitals, a few fragile" maxLength={500} data-testid="gen-notes" />
          </label>
        </Popup>
      )}

      {popup === "add" && (
        <Popup
          title="Add an order"
          hint="One order of your own. The form stays open to add another."
          onClose={() => setPopup("")}
          testId="add-order-popup"
          footer={
            <>
              {cancel}
              <Button variant="primary" onClick={add} disabled={busy} className="h-9! px-4! rounded-md!" data-testid="add-order-button">
                {busy ? "Adding..." : "Add order"}
              </Button>
            </>
          }
        >
          <label className={`${labelClass} ${wide}`}>
            Description
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={fieldClass} placeholder="Insulin for the clinic" data-testid="order-description" />
          </label>
          <FilterSelect label="Category" value={form.category} options={ORDER_CATEGORIES} allLabel="" onChange={(v) => setForm({ ...form, category: v as OrderCategory })} />
          <label className={labelClass}>
            Mass (kg)
            <NumberInput value={form.mass} onChange={(n) => setForm({ ...form, mass: n })} className={fieldClass} testId="order-mass" />
          </label>
          <label className={labelClass}>
            Destination x
            <NumberInput value={form.x} negative onChange={(n) => setForm({ ...form, x: n })} className={fieldClass} testId="order-x" />
          </label>
          <label className={labelClass}>
            Destination y
            <NumberInput value={form.y} negative onChange={(n) => setForm({ ...form, y: n })} className={fieldClass} testId="order-y" />
          </label>
          <label className={`${labelClass} ${wide}`}>
            Request tick (0 is the start of the mission)
            <NumberInput value={form.tick} integer onChange={(n) => setForm({ ...form, tick: n })} className={fieldClass} testId="order-tick" />
          </label>
        </Popup>
      )}
      {orders.length > 0 && (
        <DataTable
          data={rows}
          pageSize={8}
          columns={[
            { key: "ref", header: "Order", sortable: true, render: (v) => <span className="font-medium!">#{v}</span> },
            { key: "category", header: "Category", sortable: true, render: (v) => <Pill value={v} /> },
            { key: "description", header: "Description", render: (v) => <span className="text-xs! text-content-secondary! truncate! block! max-w-[320px]!" title={v}>{String(v).replace(/^\s*\[[^\]]+\]\s*/, "")}</span> },
            { key: "mass", header: "Mass (kg)", sortable: true, render: (v) => v ?? "-" },
            { key: "x", header: "Destination", render: (_, r) => <span className="font-mono! text-xs!">{r.x === null || r.y === null ? "-" : `(${r.x}, ${r.y})`}</span> },
            { key: "tick", header: "Request tick", sortable: true, render: (v) => v ?? "-" },
            { key: "status", header: "Status", sortable: true, render: (v) => <Pill value={v} /> },
          ]}
        />
      )}
    </StepCard>
  );
}
