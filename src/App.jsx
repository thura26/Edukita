import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import { StoreProvider } from './contexts/StoreContext'
import PageLoader from './components/Loaders'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import ScrollToTop from './components/ScrollToTop'
import AppShell from './components/AppShell'

import Onboarding from './pages/Onboarding'
import Login from './pages/Login'
import AuthCallback from './pages/AuthCallback'
import ResetPassword from './pages/ResetPassword'
import VerifyCertificate from './pages/VerifyCertificate'
import NotFound from './pages/NotFound'
import Home from './pages/Home'
import Categories from './pages/Categories'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Checkout from './pages/Checkout'
import MyClasses from './pages/MyClasses'
import Learn from './pages/Learn'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Wishlist from './pages/Wishlist'
import Cart from './pages/Cart'
import Orders from './pages/Orders'

import AdminLayout from './pages/admin/AdminLayout'

const Certificate = lazy(() => import('./pages/Certificate'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses'))
const AdminCourseForm = lazy(() => import('./pages/admin/AdminCourseForm'))
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'))
const AdminStudents = lazy(() => import('./pages/admin/AdminStudents'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function ThemedToaster() {
  const { isDark } = useTheme()
  return (
    <Toaster
      theme={isDark ? 'dark' : 'light'}
      position="top-right"
      richColors
      closeButton
      toastOptions={{ duration: 3500 }}
    />
  )
}

function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) return <PageLoader label="Opening EduKita…" />
  if (user) return <Navigate to="/home" replace />

  const onboarded =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('edukita-onboarded') === '1'
  return <Navigate to={onboarded ? '/login' : '/welcome'} replace />
}

export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StoreProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<PageLoader label="Loading…" />}>
                <Routes>
                {/* Public */}
                <Route path="/welcome" element={<Onboarding />} />
                <Route path="/login" element={<Login />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify" element={<VerifyCertificate />} />
                <Route path="/verify/:certNo" element={<VerifyCertificate />} />

                {/* Protected learner app */}
                <Route
                  element={
                    <ProtectedRoute>
                      <AppShell />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/home" element={<Home />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/courses" element={<Courses />} />
                  <Route path="/courses/:slug" element={<CourseDetail />} />
                  <Route path="/checkout/:courseId" element={<Checkout />} />
                  <Route path="/my-classes" element={<MyClasses />} />
                  <Route path="/learn/:courseId" element={<Learn />} />
                  <Route path="/certificate/:courseId" element={<Certificate />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/orders" element={<Orders />} />
                </Route>

                {/* Admin */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="courses" element={<AdminCourses />} />
                  <Route path="courses/new" element={<AdminCourseForm />} />
                  <Route path="courses/:id/edit" element={<AdminCourseForm />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="students" element={<AdminStudents />} />
                </Route>

                <Route path="/" element={<RootRedirect />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
              <ThemedToaster />
            </BrowserRouter>
          </StoreProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
