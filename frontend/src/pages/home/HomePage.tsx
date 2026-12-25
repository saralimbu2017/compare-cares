import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import { HeroSection } from "./HeroSection";
import { HowItWorks } from "./HowItWorks";
import { SignUpBanner } from "./SignUpBanner";

export function HomePage() {
  return (
    <>
      <title>Compare Cares | Find aged care homes in Melbourne</title>
      <SiteHeader currentPath="/" />
      <main id="main">
        <HeroSection />
        <HowItWorks />
        <SignUpBanner />
      </main>
      <SiteFooter />
    </>
  );
}
