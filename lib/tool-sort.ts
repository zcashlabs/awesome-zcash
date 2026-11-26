import type { Status } from "@/lib/constants";
import type { Tool } from "@/lib/schema";

export type ClientTool = Omit<Tool, "sources" | "notes" | "last_checked">;

const STATUS_ORDER: Record<Status, number> = {
  active: 0,
  maintenance: 1,
  deprecated: 2,
  eol: 2,
};

/** Active first, then maintenance, then deprecated and EOL, then by name. */
export function compareTools(a: Pick<Tool, "status" | "name">, b: Pick<Tool, "status" | "name">) {
  return (
    STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );
}
