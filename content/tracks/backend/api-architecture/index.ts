import type { Module } from "@/content/schema";
import { architectureScaling } from "@/content/tracks/backend/api-architecture/architecture-scaling";
import { auth } from "@/content/tracks/backend/api-architecture/auth";
import { http } from "@/content/tracks/backend/api-architecture/http";
import { restRouting } from "@/content/tracks/backend/api-architecture/rest-routing";
import { validationErrors } from "@/content/tracks/backend/api-architecture/validation-errors";

export const apiArchitecture: Module = {
  id: "backend-api-architecture",
  slug: "api-architecture",
  title: "API и архитектура",
  description:
    "Как программы разговаривают по сети и как устроено серверное приложение: HTTP, REST, проверка данных, вход и масштабирование.",
  lessons: [http, restRouting, validationErrors, auth, architectureScaling],
};
