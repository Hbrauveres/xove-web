import type { PersonCode } from "@services/xove-api-service";

export interface SomeonesProfileProps {
  code: PersonCode;
  place: "layer" | "alone";
}
