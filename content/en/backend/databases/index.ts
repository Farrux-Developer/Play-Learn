import type { Module } from "@/content/schema";
import { filteringAggregation } from "@/content/en/backend/databases/filtering-aggregation";
import { indexesTransactions } from "@/content/en/backend/databases/indexes-transactions";
import { joins } from "@/content/en/backend/databases/joins";
import { tablesSelect } from "@/content/en/backend/databases/tables-select";
import { writingData } from "@/content/en/backend/databases/writing-data";

export const databases: Module = {
  id: "backend-databases",
  slug: "databases",
  title: "Databases",
  description:
    "How to keep information so that it is not lost and is found quickly: SQL, links, indexes and transactions.",
  lessons: [tablesSelect, filteringAggregation, joins, writingData, indexesTransactions],
};
