import React from "react";
import Link from "next/link";
import { ShieldCheck, Mail, Clock, ArrowLeft } from "lucide-react";
import { createMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { MotionReveal } from "@/components/interactive/motion-reveal";
import { accountDeletionContent } from "@/content/account-deletion";

export const metadata = createMetadata({
  title: "Account & Data Deletion — NeuroNestle UK",
  description:
    "How to request deletion of your NeuroNestle account and the personal data linked to it.",
  path: "/account-deletion",
});

export default function AccountDeletionPage() {
  const { hero, sections } = accountDeletionContent;

  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-28 pb-20">
        <section className="py-12 md:py-16 bg-[#FCF6F0] border-b border-[#EBDFD3]/60">
          <Container>
            <MotionReveal className="max-w-3xl">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#6E6259] hover:text-[#332C26] mb-4"
              >
                <ArrowLeft size={14} /> Back to Home
              </Link>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#FBE3DA] text-[#C85F45] mb-4 ml-4">
                <ShieldCheck size={14} />
                <span>{hero.badge}</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#332C26] mb-4">
                {hero.heading}
              </h1>
              <p className="text-[#6E6259] text-base md:text-xl leading-relaxed">
                {hero.subhead}
              </p>
              <p className="text-xs text-[#8A7C73] mt-3">{hero.lastUpdated}</p>
            </MotionReveal>
          </Container>
        </section>

        <section className="py-8 bg-[#FAF5EE] border-b border-[#EBDFD3]/60">
          <Container>
            <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-white border border-[#EBDFD3] shadow-xs flex flex-col sm:flex-row gap-6">
              <div className="flex items-start gap-3">
                <Mail className="text-[#C85F45] mt-1" size={20} />
                <div>
                  <p className="text-sm font-semibold text-[#332C26]">Email us</p>
                  <a
                    href="mailto:privacy@neuronestle.co.uk?subject=Account%20Deletion%20Request"
                    className="text-sm text-[#C85F45] hover:underline"
                  >
                    privacy@neuronestle.co.uk
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="text-[#C85F45] mt-1" size={20} />
                <div>
                  <p className="text-sm font-semibold text-[#332C26]">Processed within</p>
                  <p className="text-sm text-[#6E6259]">30 days of your request</p>
                </div>
              </div>
            </div>
          </Container>
        </section>

        <section className="py-16 md:py-24 bg-white">
          <Container>
            <div className="max-w-3xl mx-auto space-y-8">
              {sections.map((sec, idx) => (
                <div key={idx}>
                  <h4 className="text-lg font-serif font-semibold text-[#332C26] mb-2">
                    {sec.heading}
                  </h4>
                  <p className="text-sm text-[#6E6259] leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
