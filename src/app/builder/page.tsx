import dynamic from "next/dynamic";

// The entire builder is client-only (Konva requires browser canvas API)
const BuilderLayout = dynamic(
  () => import("@/components/builder/BuilderLayout").then((m) => m.BuilderLayout),
  { ssr: false }
);

export default function BuilderPage() {
  return <BuilderLayout />;
}
