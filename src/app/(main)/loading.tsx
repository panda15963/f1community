import { F1LoadingView } from "@/components/common/F1LoadingView";

export default function MainLoading() {
  return (
    <F1LoadingView
      variant="page"
      label="LIVE TELEMETRY · LOADING"
      sublabel="최신 경기 · 서킷 · 커뮤니티 데이터를 불러오는 중입니다..."
    />
  );
}
