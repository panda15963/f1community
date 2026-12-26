import { F1LoadingView } from "@/components/common/F1LoadingView";

export default function AdminLoading() {
  return (
    <F1LoadingView
      variant="admin"
      label="RACE CONTROL · LOADING CONSOLE"
      sublabel="관리자 콘솔 데이터를 불러오는 중입니다..."
    />
  );
}
