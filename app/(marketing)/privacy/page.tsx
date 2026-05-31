import { SectionHeader } from "@/components/marketing/SectionHeader";

export const metadata = {
  title: "Privacy policy",
  description:
    "What information we collect on this website and how we use it. Short version: only what you submit, only to reply to you.",
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeader
        as="h1"
        eyebrow="Legal"
        title="Privacy policy"
        sub="Last updated 31 May 2026."
      />
      <div className="prose-content mt-12 space-y-8 text-ink-700">
        <Section title="Summary">
          <p>
            This policy covers the Comniwork marketing website (the pages at{" "}
            <code>/</code>, <code>/features</code>, <code>/pricing</code>,{" "}
            <code>/faq</code>, <code>/contact</code>, <code>/privacy</code>,
            and <code>/terms</code>). The Comniwork product itself — accessed
            via <code>/login</code> and the authenticated app behind it — is
            covered by a separate in-product agreement that you accept when you
            create an account.
          </p>
          <p className="font-semibold">
            Short version: we only collect what you give us, we only use it to
            reply to you, and we never sell it.
          </p>
        </Section>

        <Section title="What we collect">
          <p>
            When you submit the contact form, you give us:
          </p>
          <ul>
            <li>Your name</li>
            <li>Your email address</li>
            <li>Your company name (optional)</li>
            <li>The project type you selected</li>
            <li>The message you wrote</li>
          </ul>
          <p>
            We also receive your IP address as a side-effect of the request —
            we use it only to rate-limit submissions so the form can&apos;t be
            spammed. IP addresses are not stored beyond a short rate-limit
            window in server memory.
          </p>
        </Section>

        <Section title="How we use it">
          <p>
            Your submission is emailed to our inbox. We use it to reply to you
            and, if our work together moves forward, to keep a record of our
            conversation in standard business email. We don&apos;t add you to a
            mailing list and we don&apos;t share your information with anyone.
          </p>
        </Section>

        <Section title="Cookies and tracking">
          <p>
            This marketing site sets one functional cookie — your light or dark
            theme preference. It does not run analytics, advertising, or
            third-party trackers. If we ever add analytics, we&apos;ll update
            this page and disclose it clearly.
          </p>
        </Section>

        <Section title="Service providers">
          <p>
            We use{" "}
            <a href="https://resend.com" className="text-indigo-600 hover:underline">
              Resend
            </a>{" "}
            to deliver the contact-form email and{" "}
            <a href="https://vercel.com" className="text-indigo-600 hover:underline">
              Vercel
            </a>{" "}
            to host this site. Each handles your data only to the extent
            required to deliver their service.
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            You can ask us to delete your contact-form submission at any time.
            Email{" "}
            <a
              href="mailto:pratyush.aswal@gmail.com"
              className="text-indigo-600 hover:underline"
            >
              pratyush.aswal@gmail.com
            </a>{" "}
            with the subject line &quot;Delete my data&quot; and we&apos;ll
            confirm within a business day.
          </p>
        </Section>

        <Section title="Changes to this policy">
          <p>
            If we change anything material, we&apos;ll update the &quot;Last
            updated&quot; date at the top of this page. Continued use of the
            site after that date constitutes acceptance of the change.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Questions about this policy? Email{" "}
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
      <div className="mt-3 space-y-3 text-sm leading-relaxed [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul>li]:mt-1 [&_code]:rounded [&_code]:bg-ink-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs">
        {children}
      </div>
    </div>
  );
}
