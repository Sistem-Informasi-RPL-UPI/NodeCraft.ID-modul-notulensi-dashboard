"use client";

import {
  AlertTriangle,
  FileQuestion,
  Lock,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export interface StatusPageAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export type StatusPageIconName =
  | "not-found"
  | "error"
  | "unauthorized"
  | "forbidden";

const ICON_MAP: Record<StatusPageIconName, LucideIcon> = {
  "not-found": FileQuestion,
  error: AlertTriangle,
  unauthorized: Lock,
  forbidden: ShieldAlert,
};

export interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  icon: StatusPageIconName;
  tone?: "brand" | "warning" | "danger";
  digest?: string;
  primaryAction?: StatusPageAction;
  secondaryAction?: StatusPageAction;
  fullScreen?: boolean;
}

const TONE_STYLES: Record<
  NonNullable<StatusPageProps["tone"]>,
  { badge: string; iconWrap: string }
> = {
  brand: {
    badge: "bg-primary-50 text-brand border-primary/20",
    iconWrap: "bg-primary-50 text-brand",
  },
  warning: {
    badge: "bg-warning-bg text-warning-ink border-warning/30",
    iconWrap: "bg-warning-bg text-warning-ink",
  },
  danger: {
    badge: "bg-danger-bg text-danger-ink border-danger/20",
    iconWrap: "bg-danger-bg text-danger-ink",
  },
};

function ActionButton({
  action,
  variant,
}: {
  action: StatusPageAction;
  variant: "primary" | "outline";
}) {
  const router = useRouter();

  return (
    <Button
      variant={variant}
      size="md"
      onClick={() => {
        if (action.onClick) {
          action.onClick();
        } else if (action.href) {
          router.push(action.href);
        }
      }}
    >
      {action.label}
    </Button>
  );
}

export function StatusPage({
  code,
  title,
  description,
  icon,
  tone = "brand",
  digest,
  primaryAction,
  secondaryAction,
  fullScreen = false,
}: StatusPageProps) {
  const Icon = ICON_MAP[icon];
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={`flex w-full items-center justify-center bg-surface px-4 py-12 text-ink ${
        fullScreen ? "min-h-screen" : "min-h-[60vh]"
      }`}
    >
      <div className="w-full max-w-md rounded-3xl border border-border-soft bg-card p-6 sm:p-8 text-center shadow-sm">
        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${styles.iconWrap}`}
        >
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wide ${styles.badge}`}
        >
          HTTP {code}
        </span>

        <h1 className="mt-4 font-heading text-lg sm:text-h5 font-bold text-ink leading-snug">
          {title}
        </h1>

        <p className="mt-2 text-body-sm leading-relaxed text-ink-muted">
          {description}
        </p>

        {digest && (
          <p className="mt-3 rounded-xl border border-border-soft bg-surface px-3 py-1.5 font-mono text-xs text-ink-muted">
            Kode referensi: {digest}
          </p>
        )}

        {(primaryAction || secondaryAction) && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {primaryAction && (
              <ActionButton action={primaryAction} variant="primary" />
            )}
            {secondaryAction && (
              <ActionButton action={secondaryAction} variant="outline" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
