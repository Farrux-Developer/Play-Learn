import type { Module } from "@/content/schema";
import { architectureScaling } from "@/content/ru/backend/api-architecture/architecture-scaling";
import { auth } from "@/content/ru/backend/api-architecture/auth";
import { http } from "@/content/ru/backend/api-architecture/http";
import { restRouting } from "@/content/ru/backend/api-architecture/rest-routing";
import { validationErrors } from "@/content/ru/backend/api-architecture/validation-errors";

export const apiArchitecture: Module = {
  id: "backend-api-architecture",
  slug: "api-architecture",
  title: "API и архитектура",
  description:
    "Как программы разговаривают по сети и как устроено серверное приложение: HTTP, REST, проверка данных, вход и масштабирование.",
  lessons: [http, restRouting, validationErrors, auth, architectureScaling],
};
