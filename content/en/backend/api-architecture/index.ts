import type { Module } from "@/content/schema";
import { architectureScaling } from "@/content/en/backend/api-architecture/architecture-scaling";
import { auth } from "@/content/en/backend/api-architecture/auth";
import { http } from "@/content/en/backend/api-architecture/http";
import { restRouting } from "@/content/en/backend/api-architecture/rest-routing";
import { validationErrors } from "@/content/en/backend/api-architecture/validation-errors";

export const apiArchitecture: Module = {
  id: "backend-api-architecture",
  slug: "api-architecture",
  title: "APIs and architecture",
  description:
    "How programs talk over the network and how a server application is built: HTTP, REST, checking data, sign-in and scaling.",
  lessons: [http, restRouting, validationErrors, auth, architectureScaling],
};
