import { lazy, Suspense } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { Route, Routes, useLocation } from 'react-router';
import { PageTransition } from './design-system/index.js';
import { pagePaths } from './content/siteNavigation.js';
import { TicketStatusDialogProvider } from './features/ticket-status/TicketStatusDialogProvider.jsx';
import { AboutPage } from './pages/about/AboutPage.jsx';
import { HomePage } from './pages/home/HomePage.jsx';
import { NotFoundPage } from './pages/not-found/NotFoundPage.jsx';
import { PrivacyPage } from './pages/privacy/PrivacyPage.jsx';
import { ProductsPage } from './pages/products/ProductsPage.jsx';
import { ServicesPage } from './pages/services/ServicesPage.jsx';
import { StaffLoginPage } from './pages/staff-login/StaffLoginPage.jsx';

/* Katalog design system hanya untuk tim, jadi tidak ikut dimuat pengunjung halaman publik. */
const DesignSystemPage = lazy(() =>
  import('./pages/design-system/DesignSystemPage.jsx').then((module) => ({ default: module.DesignSystemPage })),
);

const routes = [
  { path: pagePaths.home, element: <HomePage /> },
  { path: pagePaths.about, element: <AboutPage /> },
  { path: pagePaths.products, element: <ProductsPage /> },
  { path: pagePaths.services, element: <ServicesPage /> },
  { path: pagePaths.privacy, element: <PrivacyPage /> },
  { path: pagePaths.staffLogin, element: <StaffLoginPage /> },
  {
    path: pagePaths.designSystem,
    element: (
      <Suspense fallback={null}>
        <DesignSystemPage />
      </Suspense>
    ),
  },
  { path: '*', element: <NotFoundPage /> },
];

export function App() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <TicketStatusDialogProvider>
        {/* Kunci per pathname: pindah halaman memicu transisi, pindah anchor di halaman yang sama tidak. */}
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            {routes.map((route) => (
              <Route key={route.path} path={route.path} element={<PageTransition>{route.element}</PageTransition>} />
            ))}
          </Routes>
        </AnimatePresence>
      </TicketStatusDialogProvider>
    </MotionConfig>
  );
}
