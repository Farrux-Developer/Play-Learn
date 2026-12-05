import type { Module } from "@/content/schema";
import { architectureScaling } from "@/content/uz/backend/api-architecture/architecture-scaling";
import { auth } from "@/content/uz/backend/api-architecture/auth";
import { http } from "@/content/uz/backend/api-architecture/http";
import { restRouting } from "@/content/uz/backend/api-architecture/rest-routing";
import { validationErrors } from "@/content/uz/backend/api-architecture/validation-errors";

export const apiArchitecture: Module = {
  id: "backend-api-architecture",
  slug: "api-architecture",
  title: "API va arxitektura",
  description:
    "Dasturlar tarmoq orqali qanday gaplashadi va server ilovasi qanday tuzilgan: HTTP, REST, maʼlumotlarni tekshirish, tizimga kirish va masshtablash.",
  lessons: [http, restRouting, validationErrors, auth, architectureScaling],
};
