import './i18n/i18n'
import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { PublicLayoutV2 } from './components/layout/PublicLayoutV2'
import { AdminLayout } from './components/layout/AdminLayout'
import { ErrorBoundary } from './components/shared/ErrorBoundary'
import { GdprBanner } from './components/shared/GdprBanner'
import { LanguageSelector } from './components/shared/LanguageSelector'


const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
)
const ConstructorPage = lazy(() =>
  import('./pages/ConstructorPage').then((m) => ({ default: m.ConstructorPage }))
)
const ThankYouPage = lazy(() =>
  import('./pages/ThankYouPage').then((m) => ({ default: m.ThankYouPage }))
)

// V2 Pages
const HomeV2 = lazy(() => import('./pages/v2/HomeV2').then(m => ({ default: m.HomeV2 })))
const MaterialsCraftV2 = lazy(() => import('./pages/v2/MaterialsCraftV2').then(m => ({ default: m.MaterialsCraftV2 })))
const CabinBagV2 = lazy(() => import('./pages/v2/CabinBagV2').then(m => ({ default: m.CabinBagV2 })))
const ProductPageV2 = lazy(() => import('./pages/v2/ProductPageV2').then(m => ({ default: m.ProductPageV2 })))
const MonMonogramV2 = lazy(() => import('./pages/v2/MonMonogramV2').then(m => ({ default: m.MonMonogramV2 })))
const CollectionV2 = lazy(() => import('./pages/v2/CollectionV2').then(m => ({ default: m.CollectionV2 })))
const AccountPage = lazy(() => import('./pages/v2/AccountPage').then(m => ({ default: m.AccountPage })))
const CheckoutPage = lazy(() => import('./pages/v2/CheckoutPage').then(m => ({ default: m.CheckoutPage })))
const EcommerceCheckoutPage = lazy(() => import('./pages/v2/EcommerceCheckoutPage').then(m => ({ default: m.EcommerceCheckoutPage })))
const DesignGalleryPage = lazy(() => import('./pages/v2/DesignGalleryPage').then(m => ({ default: m.DesignGalleryPage })))
const BlogPostPage = lazy(() => import('./pages/v2/BlogPostPage').then(m => ({ default: m.BlogPostPage })))
const OurStoryPage = lazy(() => import('./pages/v2/OurStoryPage').then(m => ({ default: m.OurStoryPage })))
const AuctionPage = lazy(() => import('./pages/v2/AuctionPage').then(m => ({ default: m.AuctionPage })))

// Legal pages
const PrivacyPage = lazy(() => import('./pages/v2/PrivacyPage').then(m => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import('./pages/v2/TermsPage').then(m => ({ default: m.TermsPage })))
const ShippingReturnsPage = lazy(() => import('./pages/v2/ShippingReturnsPage').then(m => ({ default: m.ShippingReturnsPage })))
const CareRepairsPage = lazy(() => import('./pages/v2/CareRepairsPage').then(m => ({ default: m.CareRepairsPage })))

const AdminLoginPage = lazy(() =>
  import('./pages/admin/LoginPage').then((m) => ({ default: m.LoginPage }))
)
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/OrdersPage').then((m) => ({ default: m.OrdersPage }))
)
const AdminOrderDetailPage = lazy(() =>
  import('./pages/admin/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage }))
)
const ClientsPage = lazy(() =>
  import('./pages/admin/ClientsPage').then((m) => ({ default: m.ClientsPage }))
)
const ClientDetailPage = lazy(() =>
  import('./pages/admin/ClientDetailPage').then((m) => ({ default: m.ClientDetailPage }))
)
const InventoryPage = lazy(() =>
  import('./pages/admin/InventoryPage').then((m) => ({ default: m.InventoryPage }))
)
const RolesPage = lazy(() =>
  import('./pages/admin/RolesPage').then((m) => ({ default: m.RolesPage }))
)
const InvoicesPage = lazy(() =>
  import('./pages/admin/InvoicesPage').then((m) => ({ default: m.InvoicesPage }))
)
const PrivateViewingsPage = lazy(() =>
  import('./pages/admin/PrivateViewingsPage').then((m) => ({ default: m.PrivateViewingsPage }))
)
const ItemsPage = lazy(() =>
  import('./pages/admin/ItemsPage').then((m) => ({ default: m.ItemsPage }))
)
const CollectionsPage = lazy(() =>
  import('./pages/admin/CollectionsPage').then((m) => ({ default: m.CollectionsPage }))
)
const PurchasesPage = lazy(() =>
  import('./pages/admin/PurchasesPage').then((m) => ({ default: m.PurchasesPage }))
)
const MyAccountPage = lazy(() =>
  import('./pages/admin/MyAccountPage').then((m) => ({ default: m.MyAccountPage }))
)
const AdminDesignLibraryPage = lazy(() =>
  import('./pages/admin/DesignLibraryPage').then((m) => ({ default: m.DesignLibraryPage }))
)
const AdminCollectionDetailPage = lazy(() =>
  import('./pages/admin/CollectionDetailPage').then((m) => ({ default: m.CollectionDetailPage }))
)
const BlogPage = lazy(() =>
  import('./pages/admin/BlogPage').then((m) => ({ default: m.BlogPage }))
)
const ReviewsPage = lazy(() =>
  import('./pages/admin/ReviewsPage').then((m) => ({ default: m.ReviewsPage }))
)
const DashboardPage = lazy(() =>
  import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const LanguagesPage = lazy(() =>
  import('./pages/admin/LanguagesPage').then((m) => ({ default: m.LanguagesPage }))
)
const PagesPage = lazy(() =>
  import('./pages/admin/PagesPage').then((m) => ({ default: m.PagesPage }))
)
const AdminAuctionsPage = lazy(() =>
  import('./pages/admin/AuctionsPage').then((m) => ({ default: m.AuctionsPage }))
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
)

const Fallback = () => <div className="flex min-h-screen items-center justify-center">Loading…</div>

const wrap = (Component: React.ComponentType, variant: 'admin' | 'public' = 'public') => (
  <ErrorBoundary variant={variant}>
    <Suspense fallback={<Fallback />}>
      <Component />
    </Suspense>
  </ErrorBoundary>
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayoutV2 />,
    children: [
      { index: true, element: wrap(HomeV2) },
      { path: 'constructor', element: wrap(ConstructorPage) },
      { path: 'thank-you', element: wrap(ThankYouPage) },
      { path: 'v2/collection', element: wrap(CollectionV2) },
      { path: 'v2/materials-craft', element: wrap(MaterialsCraftV2) },
      { path: 'v2/products/cabin-chest', element: wrap(CabinBagV2) },
      { path: 'v2/products/:slug', element: wrap(ProductPageV2) },
      { path: 'v2/mon-monogram', element: wrap(MonMonogramV2) },
      { path: 'terms', element: wrap(TermsPage) },
      { path: 'shipping-returns', element: wrap(ShippingReturnsPage) },
      { path: 'care-repairs', element: wrap(CareRepairsPage) },
      { path: 'v2/design-gallery', element: wrap(DesignGalleryPage) },
      { path: 'v2/checkout/:slug', element: wrap(CheckoutPage) },
      { path: 'v2/checkout', element: wrap(EcommerceCheckoutPage) },
      { path: 'v2/blog/:slug', element: wrap(BlogPostPage) },
      { path: 'v2/our-story', element: wrap(OurStoryPage) },
      { path: '*', element: wrap(NotFoundPage) },
    ],
  },
  {
    path: '/privacy',
    element: wrap(PrivacyPage),
  },
  {
    path: '/account',
    element: wrap(AccountPage),
  },
  {
    path: '/auction',
    element: wrap(AuctionPage),
  },
  {
    path: '/admin/login',
    element: wrap(AdminLoginPage),
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: wrap(DashboardPage, 'admin') },
      { path: 'orders', element: wrap(AdminOrdersPage, 'admin') },
      { path: 'orders/:id', element: wrap(AdminOrderDetailPage, 'admin') },
      { path: 'clients', element: wrap(ClientsPage, 'admin') },
      { path: 'clients/:id', element: wrap(ClientDetailPage, 'admin') },
      { path: 'design-library', element: wrap(AdminDesignLibraryPage, 'admin') },
      { path: 'design-library/:id', element: wrap(AdminCollectionDetailPage, 'admin') },
      { path: 'inventory', element: wrap(InventoryPage, 'admin') },
      { path: 'roles', element: wrap(RolesPage, 'admin') },
      { path: 'invoices', element: wrap(InvoicesPage, 'admin') },
      { path: 'viewings', element: wrap(PrivateViewingsPage, 'admin') },
      { path: 'items', element: wrap(ItemsPage, 'admin') },
      { path: 'auctions', element: wrap(AdminAuctionsPage, 'admin') },
      { path: 'collections', element: wrap(CollectionsPage, 'admin') },
      { path: 'purchases', element: wrap(PurchasesPage, 'admin') },
      { path: 'blog', element: wrap(BlogPage, 'admin') },
      { path: 'reviews', element: wrap(ReviewsPage, 'admin') },
      { path: 'pages', element: wrap(PagesPage, 'admin') },
      { path: 'languages', element: wrap(LanguagesPage, 'admin') },
      { path: 'my-account', element: wrap(MyAccountPage, 'admin') },
      { path: '*', element: wrap(NotFoundPage, 'admin') },
    ],
  },
])

export const App = () => {
  return (
    <>
      <RouterProvider router={router} />
      <LanguageSelector />
      <GdprBanner />
    </>
  )
}
