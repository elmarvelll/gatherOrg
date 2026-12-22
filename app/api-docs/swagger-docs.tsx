"use client";

import { useEffect, useRef, useState } from "react";
import "swagger-ui-dist/swagger-ui.css";

export default function SwaggerDocs() {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const element = container.current;

    import("swagger-ui-dist/swagger-ui-bundle.js")
      .then(({ default: SwaggerUI }) => {
        if (cancelled || !element) return;
        SwaggerUI({
          domNode: element,
          url: "/api/openapi",
          deepLinking: true,
          filter: true,
          displayRequestDuration: true,
          withCredentials: true,
          validatorUrl: null,
        });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
      element?.replaceChildren();
    };
  }, []);

  if (error) {
    return <p role="alert">Unable to load Swagger UI. Reload this page or open <a href="/api/openapi">the OpenAPI specification</a>.</p>;
  }

  return <div ref={container}>Loading API documentation…</div>;
}
