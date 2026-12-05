import type { Module } from "@/content/schema";
import { filteringAggregation } from "@/content/uz/backend/databases/filtering-aggregation";
import { indexesTransactions } from "@/content/uz/backend/databases/indexes-transactions";
import { joins } from "@/content/uz/backend/databases/joins";
import { tablesSelect } from "@/content/uz/backend/databases/tables-select";
import { writingData } from "@/content/uz/backend/databases/writing-data";

export const databases: Module = {
  id: "backend-databases",
  slug: "databases",
  title: "Maʼlumotlar bazalari",
  description:
    "Axborotni yoʻqolmaydigan va tez topiladigan qilib qanday saqlash mumkin: SQL, aloqalar, indekslar va tranzaksiyalar.",
  lessons: [tablesSelect, filteringAggregation, joins, writingData, indexesTransactions],
};
