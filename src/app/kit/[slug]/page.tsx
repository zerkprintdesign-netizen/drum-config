import dynamic from "next/dynamic";

const KitShareView = dynamic(
  () => import("@/components/kit/KitShareView").then((m) => m.KitShareView),
  { ssr: false }
);

export default function KitSharePage({
  params,
}: {
  params: { slug: string };
}) {
  return <KitShareView slug={params.slug} />;
}
