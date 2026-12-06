import { apiFetch } from "@/lib/http";
import type { MarkNotifikasiReadInput } from "./schemas/notifikasi.schema";
import type { NotifikasiListResponse } from "./types";

interface ApiEnvelope<T> {
  data: T;
}

export async function fetchNotifikasiApi(): Promise<NotifikasiListResponse> {
  const payload = await apiFetch<ApiEnvelope<NotifikasiListResponse>>(
    "/api/notifikasi",
    { cache: "no-store" },
  );

  return payload.data;
}

export async function markNotifikasiReadApi(
  input?: MarkNotifikasiReadInput,
): Promise<{ updatedCount: number; unreadCount: number }> {
  const payload = await apiFetch<
    ApiEnvelope<{ updatedCount: number; unreadCount: number }>
  >("/api/notifikasi", {
    method: "PATCH",
    body: JSON.stringify(input ?? { markAll: true }),
  });

  return payload.data;
}
