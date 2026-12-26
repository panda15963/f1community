import Link from "next/link";
import { ROUTES } from "@/lib/constants/routes";

export default function NotFound() {
  return (
    <div className="flex min-h-[75dvh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full max-w-lg rounded-2xl border border-f1-border bg-f1-surface p-8 shadow-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-f1-red/40 bg-f1-red/10 px-3 py-1 font-mono text-[11px] font-black tracking-[0.2em] text-f1-red uppercase">
          <span className="h-2 w-2 rounded-full bg-f1-red" />
          OFF TRACK · ERROR 404
        </div>

        <h1 className="mt-4 font-display text-4xl font-black tracking-tight text-f1-text sm:text-5xl">
          404
        </h1>
        <p className="mt-2 font-display text-lg font-bold text-f1-text">
          페이지를 찾을 수 없습니다 · Page Not Found
        </p>
        <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
          요청하신 주소가 변경되었거나 삭제되었습니다. 아래 링크를 통해 패독으로
          안전하게 복귀하세요.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href={ROUTES.home}
            className="rounded-md bg-f1-red px-4 py-2.5 font-display text-xs font-black tracking-wider text-white uppercase transition-opacity hover:opacity-90"
          >
            홈으로 복귀 · Home
          </Link>
          <Link
            href={ROUTES.community}
            className="rounded-md border border-f1-border bg-f1-bg-alt px-4 py-2.5 font-display text-xs font-bold tracking-wider text-f1-text uppercase transition-colors hover:border-f1-red hover:text-f1-red"
          >
            커뮤니티 · Community
          </Link>
          <Link
            href={ROUTES.races}
            className="rounded-md border border-f1-border bg-f1-bg-alt px-4 py-2.5 font-display text-xs font-bold tracking-wider text-f1-text uppercase transition-colors hover:border-f1-red hover:text-f1-red"
          >
            경기 일정 · Schedule
          </Link>
        </div>
      </div>
    </div>
  );
}
