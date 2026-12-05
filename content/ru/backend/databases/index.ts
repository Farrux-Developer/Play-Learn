import type { Module } from "@/content/schema";
import { filteringAggregation } from "@/content/ru/backend/databases/filtering-aggregation";
import { indexesTransactions } from "@/content/ru/backend/databases/indexes-transactions";
import { joins } from "@/content/ru/backend/databases/joins";
import { tablesSelect } from "@/content/ru/backend/databases/tables-select";
import { writingData } from "@/content/ru/backend/databases/writing-data";

export const databases: Module = {
  id: "backend-databases",
  slug: "databases",
  title: "Базы данных",
  description:
    "Как хранить информацию так, чтобы она не терялась и быстро находилась: SQL, связи, индексы и транзакции.",
  lessons: [tablesSelect, filteringAggregation, joins, writingData, indexesTransactions],
};
