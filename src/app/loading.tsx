import { F1LoadingView } from "@/components/common/F1LoadingView";

export default function RootLoading() {
  return (
    <F1LoadingView
      variant="fullscreen"
      label="LIGHTS OUT · LOADING F1 COMMUNITY"
      sublabel="패독 데이터를 불러오는 중입니다..."
    />
  );
}
