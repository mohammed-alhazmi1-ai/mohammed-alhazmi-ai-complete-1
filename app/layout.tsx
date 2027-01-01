import CustomScripts from '@/components/site/CustomScripts'
import './globals.css';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import SplashScreen from '@/components/site/SplashScreen'

export const metadata = {
  title: 'منصة محمد الحزمي للذكاء الاصطناعي | 2027',
  description: 'منصة عربية متكاملة لصناعة الصور والفيديو والموسيقى والبرمجة والدردشة الذكية في 2027',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        <SplashScreen durationMs={4800} logoSrc="/logo-splash.png" message="جاري تجهيز المنصة…" />
        <LanguageProvider>{children}</LanguageProvider>
                <CustomScripts />
        </body>
    </html>
  );
}
