import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AppLoginPanel from "@/components/AppLoginPanel";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "appLogin" });
  return { title: t("title"), description: t("intro"), robots: { index: false } };
}

// Opened by the MotherCAD app's "Continue with Google": the accounts server sends the visitor here with a one-time
// code (/app-login?port=N&s=NUMBER&code=CODE), and this page hands the code to MotherCAD on the same computer.
export default async function AppLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AppLoginPanel />;
}
