import type { Module } from "@/content/schema";
import { filteringAggregation } from "@/content/tracks/backend/databases/filtering-aggregation";
import { indexesTransactions } from "@/content/tracks/backend/databases/indexes-transactions";
import { joins } from "@/content/tracks/backend/databases/joins";
import { tablesSelect } from "@/content/tracks/backend/databases/tables-select";
import { writingData } from "@/content/tracks/backend/databases/writing-data";

export const databases: Module = {
  id: "backend-databases",
  slug: "databases",
  title: "Базы данных",
  description:
    "Как хранить информацию так, чтобы она не терялась и быстро находилась: SQL, связи, индексы и транзакции.",
  lessons: [tablesSelect, filteringAggregation, joins, writingData, indexesTransactions],
};
