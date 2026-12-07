"use client";

import { Award } from "lucide-react";
import { useState, type FormEvent } from "react";
import { alertToast, Button, Card, Input, Select, TextArea } from "@/components/ui";
import { formatZodError, getErrorMessage } from "@/lib/http";
import { validateAndSanitizeForm } from "@/lib/security-client";
import { cn } from "@/lib/utils";
import { useEvaluateTicket } from "../hooks/use-tickets";
import {
  formatTargetQuantity,
  formatThousandsId,
  isRupiahSatuan,
  stripNonDigits,
} from "../satuan";
import { evaluateTiketSchema } from "../schemas/tiket.schema";
import {
  RATING_EKSPEKTASI_META,
  RATING_EKSPEKTASI_VALUES,
  type RatingEkspektasiType,
  type TicketItem,
} from "../types";

export interface EvaluasiSkpCardProps {
  ticket: TicketItem;
  canEdit?: boolean;
}

const RATING_BADGE_STYLE: Record<RatingEkspektasiType, string> = {
  Di_Bawah_Ekspektasi: "bg-danger-bg text-danger-ink",
  Sesuai_Ekspektasi: "bg-success-bg text-success-ink",
  Di_Atas_Ekspektasi: "bg-primary-50 text-brand",
};

function recommendRating(
  realisasi: number,
  target: number,
): RatingEkspektasiType {
  if (realisasi < target) return "Di_Bawah_Ekspektasi";
  if (realisasi > target) return "Di_Atas_Ekspektasi";
  return "Sesuai_Ekspektasi";
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function EvaluasiSkpCard({
  ticket,
  canEdit = false,
}: EvaluasiSkpCardProps) {
  const evaluateMutation = useEvaluateTicket(ticket.id);

  const initialRealisasi = ticket.realisasiKuantitas ?? ticket.progresSubmisiCount;
  const [realisasi, setRealisasi] = useState<string>(() =>
    String(initialRealisasi),
  );
  const [ratingOverride, setRatingOverride] = useState<string>(() => {
    if (!ticket.ratingEkspektasi) return "AUTO";
    const autoInitial = recommendRating(
      initialRealisasi,
      ticket.kuantitasDitugaskan,
    );
    return ticket.ratingEkspektasi === autoInitial
      ? "AUTO"
      : ticket.ratingEkspektasi;
  });
  const [umpanBalik, setUmpanBalik] = useState<string>(
    () => ticket.umpanBalikKaprodi ?? "",
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isRupiah = isRupiahSatuan(ticket.satuan);
  const numericRealisasi = Number.isFinite(Number(realisasi))
    ? Math.max(0, Math.trunc(Number(realisasi)))
    : 0;
  const autoRating = recommendRating(
    numericRealisasi,
    ticket.kuantitasDitugaskan,
  );
  const effectiveRating: RatingEkspektasiType =
    ratingOverride === "AUTO"
      ? autoRating
      : (ratingOverride as RatingEkspektasiType);
  const effectiveMeta = RATING_EKSPEKTASI_META[effectiveRating];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});

    const sanitized = validateAndSanitizeForm({
      realisasiKuantitas: Number(realisasi),
      ratingEkspektasi:
        ratingOverride === "AUTO" ? undefined : ratingOverride,
      umpanBalikKaprodi: umpanBalik,
    });

    if (!sanitized) return;

    const parsed = evaluateTiketSchema.safeParse(sanitized);
    if (!parsed.success) {
      setFieldErrors(formatZodError(parsed.error));
      alertToast.error(
        parsed.error.issues[0]?.message ??
          "Periksa kembali isian yang ditandai.",
      );
      return;
    }

    try {
      await evaluateMutation.mutateAsync(parsed.data);
      alertToast.success(
        `Evaluasi SKP tersimpan: ${numericRealisasi}/${ticket.kuantitasDitugaskan} (${effectiveMeta.label}).`,
      );
    } catch (err) {
      alertToast.error(
        getErrorMessage(err, "Gagal menyimpan evaluasi akhir tahun SKP."),
      );
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-brand" />
          <h3 className="font-heading text-h6 font-bold text-ink">
            Evaluasi Akhir Tahun SKP
          </h3>
        </div>
        {ticket.ratingEkspektasi && (
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold",
              RATING_BADGE_STYLE[ticket.ratingEkspektasi],
            )}
          >
            Angka {RATING_EKSPEKTASI_META[ticket.ratingEkspektasi].score} ·{" "}
            {RATING_EKSPEKTASI_META[ticket.ratingEkspektasi].label}
          </span>
        )}
      </div>

      {!canEdit ? (
        ticket.ratingEkspektasi ? (
          <div className="space-y-3 rounded-2xl bg-surface p-4 text-body-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase text-ink-muted">
                  Target vs Realisasi
                </p>
                <p className="mt-0.5 font-heading text-body-md font-bold text-ink">
                  {(ticket.realisasiKuantitas ?? 0).toLocaleString("id-ID")} /{" "}
                  {ticket.kuantitasDitugaskan.toLocaleString("id-ID")}{" "}
                  {ticket.satuan}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-ink-muted">
                  Tanggal Evaluasi
                </p>
                <p className="mt-0.5 font-medium text-ink">
                  {ticket.tanggalEvaluasi
                    ? formatDate(ticket.tanggalEvaluasi)
                    : "—"}
                </p>
              </div>
            </div>
            {ticket.umpanBalikKaprodi && (
              <div>
                <p className="text-[11px] font-semibold uppercase text-ink-muted">
                  Umpan Balik Berkelanjutan Kaprodi
                </p>
                <p className="mt-1 text-ink leading-relaxed">
                  {ticket.umpanBalikKaprodi}
                </p>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-2xl bg-surface p-4 text-body-sm text-ink-muted">
            Evaluasi akhir tahun SKP (perbandingan realisasi vs target &amp;
            rating ekspektasi) belum dicatat oleh Kaprodi.
          </p>
        )
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <p className="text-[12px] text-ink-muted">
            Hasil evaluasi ini otomatis masuk ke rekap{" "}
            <strong className="text-ink">PDF Evaluasi Kinerja SKP</strong> dosen.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface px-4 py-3 text-[12px]">
            <span className="text-ink-muted">
              Target:{" "}
              <strong className="text-ink">
                {formatTargetQuantity(
                  ticket.kuantitasDitugaskan,
                  ticket.satuan,
                )}
              </strong>
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-bold",
                RATING_BADGE_STYLE[effectiveRating],
              )}
            >
              Hasil: {effectiveMeta.score} · {effectiveMeta.label}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isRupiah ? (
              <Input
                name="realisasiKuantitas"
                type="text"
                inputMode="numeric"
                label="Realisasi (Rp)"
                required
                placeholder="Rp 0"
                value={realisasi ? `Rp ${formatThousandsId(realisasi)}` : ""}
                onChange={(e) => {
                  setRealisasi(stripNonDigits(e.target.value));
                  setRatingOverride("AUTO");
                }}
                error={fieldErrors.realisasiKuantitas}
              />
            ) : (
              <Input
                name="realisasiKuantitas"
                type="text"
                inputMode="numeric"
                label={`Realisasi (${ticket.satuan})`}
                required
                placeholder="0"
                value={realisasi}
                onChange={(e) => {
                  setRealisasi(stripNonDigits(e.target.value));
                  setRatingOverride("AUTO");
                }}
                error={fieldErrors.realisasiKuantitas}
              />
            )}

            <Select
              id="evaluasi-rating-ekspektasi"
              label="Rating Hasil Kerja"
              value={ratingOverride}
              onChange={(e) => setRatingOverride(e.target.value)}
              error={fieldErrors.ratingEkspektasi}
              options={[
                {
                  value: "AUTO",
                  label: `Otomatis (${RATING_EKSPEKTASI_META[autoRating].shortLabel})`,
                },
                ...RATING_EKSPEKTASI_VALUES.map((r) => ({
                  value: r,
                  label: `${RATING_EKSPEKTASI_META[r].score} — ${RATING_EKSPEKTASI_META[r].label}`,
                })),
              ]}
            />
          </div>

          <TextArea
            id="evaluasi-umpan-balik"
            label="Umpan Balik Berkelanjutan Kaprodi"
            required
            size="sm"
            rows={3}
            placeholder="Contoh: Kaprodi: ybs telah membimbing 12 dari 15 mahasiswa berprestasi; perlu peningkatan pendampingan di semester berikutnya."
            value={umpanBalik}
            onChange={(e) => setUmpanBalik(e.target.value)}
            error={fieldErrors.umpanBalikKaprodi}
          />


          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            isLoading={evaluateMutation.isPending}
          >
            {ticket.ratingEkspektasi
              ? "Perbarui Evaluasi SKP"
              : "Simpan Evaluasi Akhir Tahun"}
          </Button>
        </form>
      )}
    </Card>
  );
}
