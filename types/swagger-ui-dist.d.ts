declare module "swagger-ui-dist/swagger-ui-bundle.js" {
  export default function SwaggerUI(options: {
    domNode: HTMLElement;
    url: string;
    deepLinking?: boolean;
    filter?: boolean;
    displayRequestDuration?: boolean;
    withCredentials?: boolean;
    validatorUrl?: string | null;
  }): unknown;
}
