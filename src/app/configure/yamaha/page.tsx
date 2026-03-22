import dynamic from "next/dynamic";

// Client-only — Three.js cannot SSR
const YamahaConfigurator = dynamic(
  () => import("@/components/configurator/YamahaConfigurator").then((m) => m.YamahaConfigurator),
  { ssr: false }
);

export default function YamahaConfiguratorPage() {
  return <YamahaConfigurator />;
}
