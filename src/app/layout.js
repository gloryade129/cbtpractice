import '@/styles/studio-system.css';
import { CbtProvider } from '@/context/CbtProvider';
import FilmGrainAndCursor from '@/components/studio/FilmGrainAndCursor';
import {
  PageTransitionCurtain,
  RouteContentWrapper,
} from '@/components/studio/MotionEngine';
import StudioHeader from '@/components/studio/StudioHeader';
import StudioFooter from '@/components/studio/StudioFooter';
import AuthModal from '@/components/studio/AuthModal';

export const metadata = {
  title: 'Unilorin CBT Practice',
  description:
    'Read simplified lecture notes, drill shuffled CBT questions, and take 45-question timed mocks for your Unilorin exams.',
  openGraph: {
    title: 'Unilorin CBT Practice',
    description:
      'Read simplified lecture notes, drill shuffled CBT questions, and take 45-question timed mocks for your Unilorin exams.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <CbtProvider>
          <div className="gg-shell">
            <FilmGrainAndCursor />
            <PageTransitionCurtain />
            <StudioHeader />
            <RouteContentWrapper>{children}</RouteContentWrapper>
            <StudioFooter />
            <AuthModal />
          </div>
        </CbtProvider>
      </body>
    </html>
  );
}
