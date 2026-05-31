import { SectionHeader } from "@/components/marketing/SectionHeader";

export const metadata = {
  title: "Terms of service",
  description:
    "The terms that govern your use of this website. Plain-language version, no traps.",
};

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeader
        as="h1"
        eyebrow="Legal"
        title="Terms of service"
        sub="Last updated 31 May 2026."
      />
      <div className="mt-12 space-y-8 text-ink-700">
        <Section title="What this document covers">
          <p>
            These terms apply to the Comniwork marketing website. By using the
            site you agree to them. If you don&apos;t, please don&apos;t use
            the site. Use of the Comniwork product itself (sign-in, the
            authenticated app) is governed by a separate agreement you accept
            during sign-up.
          </p>
        </Section>

        <Section title="Acceptable use">
          <p>You agree not to:</p>
          <ul>
            <li>Scrape the site at a rate intended to disrupt service.</li>
            <li>Attempt to gain unauthorised access to systems or data.</li>
            <li>
              Submit content via the contact form that is illegal, abusive, or
              that you don&apos;t have the right to share.
            </li>
            <li>
              Reverse-engineer or copy the design, code, or content of the site
              for use in a competing product.
            </li>
          </ul>
        </Section>

        <Section title="Intellectual property">
          <p>
            The text, design, screenshots, and code of this marketing site are
            ours. You&apos;re welcome to link to any page; you&apos;re welcome
            to share a screenshot in good faith (e.g. on social media or in a
            review). You may not republish substantial portions of the content
            without written permission.
          </p>
        </Section>

        <Section title="Engagements and proposals">
          <p>
            Any conversation, proposal, or estimate that begins via the contact
            form is preliminary until both parties sign a written engagement
            letter. Information shared here is not a binding offer of services
            or pricing.
          </p>
        </Section>

        <Section title="No warranty">
          <p>
            This site is provided &quot;as is&quot;. We try to keep it accurate
            and available, but we don&apos;t warrant that it&apos;s
            uninterrupted, error-free, or that the information on it is current
            at every moment.
          </p>
        </Section>

        <Section title="Limitation of liability">
          <p>
            To the maximum extent permitted by law, we are not liable for any
            indirect, incidental, or consequential damages arising from your
            use of this website.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            We may update these terms occasionally. The date at the top of this
            page reflects the most recent change. Continued use of the site
            constitutes acceptance.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Questions? Email{" "}
            <a
              href="mailto:pratyush.aswal@gmail.com"
              className="text-indigo-600 hover:underline"
            >
              pratyush.aswal@gmail.com
            </a>
            .
          </p>
        </Section>
      </div>
    </section>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-ink-900">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul>li]:mt-1">
        {children}
      </div>
    </div>
  );
}
