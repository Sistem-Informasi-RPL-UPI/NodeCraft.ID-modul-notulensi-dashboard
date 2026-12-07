"use client";

import { Award, FileDown, Layers } from "lucide-react";
import Link from "next/link";
import { Card, Select } from "@/components/ui";
import { cn } from "@/lib/utils";
import { KATEGORI_TARGET_META } from "@/modules/target";
import type { SkpCategorySummaryItem, SkpEvaluasiSummary } from "../types";

export interface SkpOverviewSectionProps {
  title: string;
  selectedYear: string;
  availableYears: number[];
  onYearChange: (year: string) => void;
  categories: SkpCategorySummaryItem[];
  evaluasi: SkpEvaluasiSummary;
  isFetching?: boolean;
  pdfHref?: string;
  pdfLabel?: string;
}

const EMPTY_SEGMENTS = Array.from({ length: 8 }, (_, idx) => idx);
const MAX_PROGRESS_SEGMENTS = 20;

export function SkpOverviewSection({
  title,
  selectedYear,
  availableYears,
  onYearChange,
  categories,
  evaluasi,
  isFetching = false,
  pdfHref,
  pdfLabel,
}: SkpOverviewSectionProps) {
  const belumDievaluasi = Math.max(
    0,
    evaluasi.totalCount - evaluasi.evaluatedCount,
  );

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-brand">
            <Layers className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-heading text-h5 font-bold text-ink">{title}</h2>
            <p className="text-[12px] text-ink-muted">
              Ringkasan capaian per kategori SKP (IKU · IKK · IKF · IKP) &amp;
              evaluasi akhir tahun
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isFetching && (
            <span className="text-[11px] font-medium text-ink-muted">
              Memperbarui...
            </span>
          )}
          {pdfHref && pdfLabel && (
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-border-default bg-card px-3.5 text-[12px] font-semibold text-ink hover:bg-primary-50 hover:text-brand transition-colors"
            >
              <FileDown className="h-4 w-4" />
              <span>{pdfLabel}</span>
            </a>
          )}
          <Select
            id="dashboard-filter-tahun-skp"
            label="Periode SKP"
            size="filter"
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="min-w-[140px]"
            options={[
              { value: "Semua", label: "Semua Tahun" },
              ...availableYears.map((y) => ({
                value: String(y),
                label: `Tahun ${y}`,
              })),
            ]}
          />
        </div>
      </div>

      {/* 4 Kategori SKP Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const meta = KATEGORI_TARGET_META[cat.kategori];
          const hasTarget = cat.totalTarget > 0 || cat.totalTiket > 0;
          const isFull =
            cat.totalTiket > 0 &&
            (cat.tercapaiCount >= cat.totalTiket || cat.capaianPersen >= 100);

          const segmentCount =
            cat.totalTiket > 0
              ? Math.min(cat.totalTiket, MAX_PROGRESS_SEGMENTS)
              : 0;
          const filledSegments =
            cat.totalTiket > 0
              ? cat.totalTiket <= MAX_PROGRESS_SEGMENTS
                ? cat.tercapaiCount
                : Math.round(
                    (cat.tercapaiCount / cat.totalTiket) * segmentCount,
                  )
              : 0;

          return (
            <div
              key={cat.kategori}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-border-soft bg-surface/60 p-4 sm:p-5 transition-colors hover:border-primary/25"
            >
              {/* Header: Badge Kotak + Nama Kategori & Sumber */}
              <div className="flex items-start gap-3">
                <span
                  title={meta.fullName}
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-heading text-[13px] font-bold tracking-wide",
                    hasTarget
                      ? "bg-primary text-white shadow-xs"
                      : "bg-primary-50 text-brand",
                  )}
                >
                  {cat.kategori}
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-body-sm font-bold leading-snug text-ink">
                    {meta.fullName}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                    {meta.source}
                  </p>
                </div>
              </div>

              {/* Hero Persentase + Status */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                  <div className="flex items-baseline gap-0.5">
                    <span
                      className={cn(
                        "font-heading text-h2 font-bold leading-none tracking-tight",
                        hasTarget ? "text-ink" : "text-ink-subtle",
                      )}
                    >
                      {cat.capaianPersen}
                    </span>
                    <span
                      className={cn(
                        "font-heading text-body-md font-bold",
                        hasTarget ? "text-ink-muted" : "text-ink-subtle",
                      )}
                    >
                      %
                    </span>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[12px] font-semibold",
                      !hasTarget
                        ? "text-ink-subtle"
                        : isFull
                          ? "text-success-ink"
                          : "text-ink-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        !hasTarget
                          ? "bg-border-default"
                          : isFull
                            ? "bg-success"
                            : "bg-primary",
                      )}
                    />
                    {!hasTarget
                      ? "Belum ada target"
                      : isFull
                        ? "Tercapai penuh"
                        : "Sedang berjalan"}
                  </span>
                </div>

                {/* Segmented Progress Indicator */}
                {segmentCount === 0 ? (
                  <div
                    className="grid grid-cols-8 gap-1.5"
                    aria-label="Belum ada target"
                  >
                    {EMPTY_SEGMENTS.map((idx) => (
                      <span
                        key={idx}
                        className="h-2 rounded-full border border-dashed border-border-default"
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-1"
                    role="progressbar"
                    aria-valuenow={cat.capaianPersen}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Capaian ${cat.kategori} ${cat.capaianPersen}%`}
                  >
                    {Array.from({ length: segmentCount }, (_, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          "h-2 flex-1 rounded-full transition-colors",
                          idx < filledSegments
                            ? "bg-primary"
                            : "bg-border-soft",
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Footer: Indikator & Tiket Tercapai */}
              <div className="flex items-center justify-between gap-2 border-t border-border-soft pt-3 text-[12px] text-ink-muted">
                <span className="truncate">
                  <strong className="font-semibold text-ink">
                    {cat.totalTarget}
                  </strong>{" "}
                  indikator
                </span>
                <span className="shrink-0">
                  <strong className="font-semibold text-ink">
                    {cat.tercapaiCount}/{cat.totalTiket}
                  </strong>{" "}
                  tiket tercapai
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ringkasan Evaluasi Akhir Tahun SKP */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Award className="h-4 w-4 text-brand" />
            Evaluasi Akhir Tahun ({evaluasi.evaluatedCount}/
            {evaluasi.totalCount}):
          </span>
          <span className="rounded-full bg-primary-50 px-2.5 py-0.5 font-bold text-brand">
            Di Atas: {evaluasi.diAtasCount}
          </span>
          <span className="rounded-full bg-success-bg px-2.5 py-0.5 font-bold text-success-ink">
            Sesuai: {evaluasi.sesuaiCount}
          </span>
          <span className="rounded-full bg-danger-bg px-2.5 py-0.5 font-bold text-danger-ink">
            Di Bawah: {evaluasi.diBawahCount}
          </span>
          <span className="rounded-full bg-card px-2.5 py-0.5 font-medium text-ink-muted border border-border-soft">
            Belum dinilai: {belumDievaluasi}
          </span>
        </div>

        <Link
          href="/tiket"
          className="text-[12px] font-bold text-brand hover:underline"
        >
          Kelola Evaluasi &rarr;
        </Link>
      </div>
    </Card>
  );
}
