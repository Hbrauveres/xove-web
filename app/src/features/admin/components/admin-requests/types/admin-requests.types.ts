import type { AccessRequestView } from "@services/xove-api-service";

export interface AdminRequestsProps {
  requests: AccessRequestView[];
  busy: boolean;
  onApprove: (code: string) => void;
  onDecline: (code: string) => void;
}
