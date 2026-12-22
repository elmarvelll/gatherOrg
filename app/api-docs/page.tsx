import type { Metadata } from "next";
import SwaggerDocs from "./swagger-docs";

export const metadata: Metadata = {
  title: "API documentation · Gather0rg",
  description: "Explore and try the Gather0rg API with Swagger UI.",
};

export default function ApiDocsPage() {
  return (
    <main style={{ maxWidth: 1460, margin: "0 auto", padding: "24px 16px" }}>
      <p>
        <a href="/login">Sign in</a> to try protected endpoints. Requests use your
        browser session and change real application data. {" "}
        <a href="/api/openapi">Download the OpenAPI specification</a>.
      </p>
      <SwaggerDocs />
    </main>
  );
}
