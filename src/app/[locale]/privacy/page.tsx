import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { alternatesFor } from "@/lib/paths";
import { getPrivacyNotice } from "@/lib/privacy";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return { title: t("title"), description: t("intro"), alternates: alternatesFor(locale, "/privacy") };
}

/** mothercad.com/privacy: the Privacy Notice as a page (the footer links here). The words are the notice's own, in
 *  English, from the one file the sign-up window and the app also show. */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const notice = getPrivacyNotice();
  return (
    <section className="container-k py-20">
      <h1 className="text-[clamp(2.4rem,5vw,4rem)] font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-white/65">{t("intro")}</p>
      <p className="mt-3 text-[14px] text-white/45">
        {t("version", { version: notice.version })} · <a href="/legal/privacy.txt" className="text-[#7fc4ff] hover:underline">{t("plain")}</a>
      </p>
      <div lang="en" className="mt-12 max-w-3xl space-y-10">
        {notice.sections.map((s) => (
          <div key={s.heading}>
            <h2 className="text-2xl font-semibold">{s.heading}</h2>
            <div className="mt-3 space-y-3 text-[17px] leading-relaxed text-white/75">
              {s.blocks.map((b, i) =>
                b.kind === "list" ? (
                  <ul key={i} className="list-disc space-y-1.5 pl-6">
                    {b.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : (
                  <p key={i}>{b.text}</p>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
