"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { useUiStore } from "@/stores/uiStore";

interface ReportContentButtonProps {
  targetType: "post" | "comment";
  targetId: string;
  targetPreview: string;
  compact?: boolean;
}

const REPORT_REASONS = [
  { id: "spam", ko: "스팸 · 도배 · 광고", en: "Spam / Advertising" },
  { id: "abuse", ko: "욕설 · 혐오 · 비방", en: "Abuse / Hate Speech" },
  { id: "harassment", ko: "괴롭힘 · 개인정보 노출", en: "Harassment / Doxxing" },
  { id: "spoiler", ko: "무단 스포일러", en: "Unmarked Spoiler" },
  { id: "misinfo", ko: "허위 사실 · 사칭", en: "Misinformation / Impersonation" },
  { id: "other", ko: "기타 운영 정책 위반", en: "Other Policy Violation" },
] as const;

export function ReportContentButton({
  targetType,
  targetId,
  targetPreview,
  compact = false,
}: ReportContentButtonProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useUiStore();

  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<(typeof REPORT_REASONS)[number]["id"]>(
    "spam"
  );
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleOpen = () => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    setStatus(null);
    setOpen(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetId,
          targetPreview,
          reason,
          details: details.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reported?: boolean;
        error?: string;
      };
      if (!res.ok || !data.reported) {
        setStatus({
          type: "error",
          text:
            data.error ||
            (isKo ? "신고 접수에 실패했습니다." : "Failed to submit report."),
        });
        setSubmitting(false);
        return;
      }
      setStatus({
        type: "success",
        text: isKo
          ? "신고가 접수되었습니다. 관리자가 검토 후 조치합니다."
          : "Report submitted. Moderators will review shortly.",
      });
      setDetails("");
      setSubmitting(false);
      window.setTimeout(() => setOpen(false), 1400);
    } catch {
      setStatus({
        type: "error",
        text: isKo ? "네트워크 오류가 발생했습니다." : "Network error.",
      });
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title={isKo ? "부적절한 콘텐츠 신고" : "Report inappropriate content"}
        className={cn(
          "cursor-pointer transition-colors",
          compact
            ? "font-semibold text-f1-text-muted hover:text-f1-red"
            : "inline-flex items-center gap-1 rounded-md border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 font-mono text-xs font-bold text-f1-text-muted hover:border-f1-red hover:text-f1-red"
        )}
      >
        <span>🚩</span>
        <span>{isKo ? "신고" : "Report"}</span>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => !submitting && setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-f1-border bg-f1-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-f1-border pb-3">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-widest text-f1-red uppercase">
                  MODERATION · REPORT
                </p>
                <h3 className="mt-0.5 font-display text-base font-black text-f1-text">
                  {targetType === "post"
                    ? isKo
                      ? "게시글 신고"
                      : "Report Post"
                    : isKo
                      ? "댓글 신고"
                      : "Report Comment"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setOpen(false)}
                className="cursor-pointer rounded px-2 py-1 font-mono text-xs text-f1-text-muted hover:text-f1-text"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text-secondary">
                <span className="line-clamp-2">{targetPreview}</span>
              </div>

              <div className="space-y-1.5">
                <p className="font-display text-xs font-bold text-f1-text">
                  {isKo ? "신고 사유 선택" : "Select a reason"}
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {REPORT_REASONS.map((item) => (
                    <label
                      key={item.id}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs transition-colors",
                        reason === item.id
                          ? "border-f1-red bg-f1-red/10 font-bold text-f1-text"
                          : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      <input
                        type="radio"
                        name="report-reason"
                        checked={reason === item.id}
                        onChange={() => setReason(item.id)}
                        className="accent-[#E10600]"
                      />
                      <span>{isKo ? item.ko : item.en}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={
                    isKo
                      ? "추가 설명이 있다면 입력해 주세요 (선택)"
                      : "Optional additional details..."
                  }
                  className="w-full rounded-md border border-f1-border bg-f1-bg-alt px-3 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none"
                />
              </div>

              {status ? (
                <p
                  className={cn(
                    "rounded-md border px-3 py-2 text-xs font-semibold",
                    status.type === "error"
                      ? "border-f1-red/40 bg-f1-red/10 text-f1-red"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  )}
                >
                  {status.text}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setOpen(false)}
                >
                  {isKo ? "취소" : "Cancel"}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                >
                  {submitting
                    ? isKo
                      ? "접수 중..."
                      : "Submitting..."
                    : isKo
                      ? "신고 접수"
                      : "Submit Report"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
