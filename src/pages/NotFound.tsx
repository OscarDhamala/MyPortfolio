import { ArrowLeft } from "@phosphor-icons/react";
import PillLink from "@/components/site/PillLink";

const NotFound = () => (
  <main className="mx-auto flex min-h-[100dvh] max-w-[1400px] flex-col justify-end gap-8 px-5 pb-16 md:px-8">
    <h1 className="text-[clamp(6rem,24vw,22rem)] font-semibold leading-[0.85] tracking-[-0.07em]">
      4<span className="text-accent">0</span>4
    </h1>
    <p className="max-w-[40ch] text-lg text-muted-foreground">This page doesn't exist. The rest of the site does.</p>
    <div>
      <PillLink href="/" label="Back home" icon={<ArrowLeft size={18} weight="bold" />} />
    </div>
  </main>
);

export default NotFound;
