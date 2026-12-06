import { apiFetch } from "@/lib/http";
import type { DosenDashboardData, KaprodiDashboardData } from "./types";

interface ApiEnvelope<T> {
  data: T;
}

export async function fetchKaprodiDashboardApi(
  tahun?: number,
): Promise<KaprodiDashboardData> {
  const qs = tahun ? `?tahun=${tahun}` : "";
  const payload = await apiFetch<ApiEnvelope<KaprodiDashboardData>>(
    `/api/dashboard/kaprodi${qs}`,
    { cache: "no-store" },
  );

  return payload.data;
}

export async function fetchDosenDashboardApi(
  tahun?: number,
): Promise<DosenDashboardData> {
  const qs = tahun ? `?tahun=${tahun}` : "";
  const payload = await apiFetch<ApiEnvelope<DosenDashboardData>>(
    `/api/dashboard/dosen${qs}`,
    { cache: "no-store" },
  );

  return payload.data;
}
