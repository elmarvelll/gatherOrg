import specification from "@/app/lib/openapi.json";

export function GET() {
  return Response.json(specification);
}
