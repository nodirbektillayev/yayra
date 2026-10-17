import { ProtectedRoute, PublicOnlyRoute } from "@/components/auth/RouteGuards";
import { Spin } from "antd";
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const DashboardLayout = lazy(
  () => import("@/components/layout/DashboardLayout"),
);
const ActivitiesPage = lazy(() => import("@/pages/ActivitiesPage"));
const AuthorsPage = lazy(() => import("@/pages/AuthorsPage"));
const ActivityFormPage = lazy(() => import("@/pages/ActivityFormPage"));
const AdminsPage = lazy(() => import("@/pages/AdminsPage"));
const CategoriesPage = lazy(() => import("@/pages/CategoriesPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const GenresPage = lazy(() => import("@/pages/GenresPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const MediaLibraryPage = lazy(() => import("@/pages/MediaLibraryPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const StoriesPage = lazy(() => import("@/pages/StoriesPage"));
const StoryDetailPage = lazy(() => import("@/pages/StoryDetailPage"));
const StoryFormPage = lazy(() => import("@/pages/StoryFormPage"));
const UsersPage = lazy(() => import("@/pages/UsersPage"));

function PageLoader() {
  return (
    <div className="flex h-40 w-full items-center justify-center">
      <Spin />
    </div>
  );
}

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />

          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="activities/new" element={<ActivityFormPage />} />
          <Route path="activities/:id/edit" element={<ActivityFormPage />} />

          <Route path="stories" element={<StoriesPage />} />
          <Route path="stories/new" element={<StoryFormPage />} />
          <Route path="stories/:id/edit" element={<StoryFormPage />} />
          <Route path="stories/:id" element={<StoryDetailPage />} />

          <Route path="genres" element={<GenresPage />} />
          <Route path="authors" element={<AuthorsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="media-library" element={<MediaLibraryPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="admin" element={<AdminsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;