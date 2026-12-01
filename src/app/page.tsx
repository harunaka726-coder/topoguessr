import AppShell from "@/components/AppShell";
import GameApp from "@/components/GameApp";

export default function Home() {
  return (
    <AppShell showAd footerLinks="desktop" fillViewport>
      <GameApp />
    </AppShell>
  );
}
