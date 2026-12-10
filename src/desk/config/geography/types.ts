export type Geography = {
  id: string;
  name: string;
  type: "state" | "district" | "region" | "assembly" | "municipality" | "ward";
  parentId: string | null;
};