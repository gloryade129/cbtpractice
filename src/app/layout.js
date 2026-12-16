import '@/styles/studio-system.css';
import { CbtProvider } from '@/context/CbtProvider';
import FilmGrainAndCursor from '@/components/studio/FilmGrainAndCursor';
import {
  PageTransitionCurtain,
  RouteContentWrapper,
} from '@/components/studio/MotionEngine';
import StudioHeader from '@/components/studio/StudioHeader';
import CourseSubNav from '@/components/studio/CourseSubNav';
import StudioFooter from '@/components/studio/StudioFooter';
import AuthModal from '@/components/studio/AuthModal';
import EmailVerificationOverlay from '@/components/studio/EmailVerificationOverlay';
import MobileBottomBar from '@/components/studio/MobileBottomBar';
import FeedbackModal from '@/components/studio/FeedbackModal';
import WelcomeGuideModal from '@/components/studio/WelcomeGuideModal';
import MonetizationSurveyModal from '@/components/studio/MonetizationSurveyModal';
import WhatsAppBotWidget from '@/components/studio/WhatsAppBotWidget';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f2f0' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
};

export const metadata = {
  title: 'Unilorin Exam Prep',
  description:
    'Read detailed lecture guides, study course PDFs, practice objective CBT drills, German short-answer questions, and full written theory exams.',
  icons: {
    icon: '/icon-192.png',
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'UIL Prep',
  },
  openGraph: {
    title: 'Unilorin Exam Prep',
    description:
      'Read detailed lecture guides, study course PDFs, practice objective CBT drills, German short-answer questions, and full written theory exams.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('uil_cbt_theme')==='dark')document.documentElement.setAttribute('data-theme','dark');}catch(e){}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <CbtProvider>
          <div className="gg-shell">
            <FilmGrainAndCursor />
            <PageTransitionCurtain />
            <StudioHeader />
            <CourseSubNav />
            <RouteContentWrapper>{children}</RouteContentWrapper>
            <StudioFooter />
            <AuthModal />
            <EmailVerificationOverlay />
            <WelcomeGuideModal />
            <MonetizationSurveyModal />
            <FeedbackModal />
            <WhatsAppBotWidget />
            <MobileBottomBar />
          </div>
        </CbtProvider>
      </body>
    </html>
  );
}
