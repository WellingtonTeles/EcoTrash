import { Suspense, lazy, useEffect } from "react";
import { IonApp } from "@ionic/react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import AppLayout from "./components/AppLayout";
import AuthLayout from "./components/AuthLayout";
import LoadingState from "./components/LoadingState";
import { useAppStore } from "./store/app-store";

const HomePage           = lazy(() => import("./pages/HomePage"));
const CategoriesPage     = lazy(() => import("./pages/CategoriesPage"));
const CategoryPointsPage = lazy(() => import("./pages/CategoryPointsPage"));
const ReviewPage         = lazy(() => import("./pages/ReviewPage"));
const MapPage            = lazy(() => import("./pages/MapPage"));
const AddPointPage       = lazy(() => import("./pages/AddPointPage"));
const ProfilePage        = lazy(() => import("./pages/ProfilePage"));
const LoginPage          = lazy(() => import("./pages/LoginPage"));
const RegisterPage       = lazy(() => import("./pages/RegisterPage"));
const ConsciousDisposalPage = lazy(() => import("./pages/ConsciousDisposalPage"));
const AdminPendingPage   = lazy(() => import("./pages/AdminPendingPage"));
const NotFoundPage       = lazy(() => import("./pages/NotFoundPage"));

function App() {
  const loadCategories = useAppStore((state) => state.loadCategories);
  const initializeAuth = useAppStore((state) => state.initializeAuth);

  useEffect(() => {
    loadCategories();
    initializeAuth();
  }, [initializeAuth, loadCategories]);

  return (
    <IonApp>
      <BrowserRouter>
        <Suspense fallback={<LoadingState label="Carregando..." />}>
          <Routes>
            {/* Auth — layout próprio, sem tab bar */}
            <Route path="/auth" element={<AuthLayout />}>
              <Route index element={<Navigate to="/auth/login" replace />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="cadastro" element={<RegisterPage />} />
            </Route>

            {/* App shell com header + tab bar */}
            <Route element={<AppLayout />}>
              <Route path="/"                              element={<HomePage />} />
              <Route path="/descarte-consciente"          element={<ConsciousDisposalPage />} />
              <Route path="/categorias"                    element={<CategoriesPage />} />
              <Route path="/categorias/:slug/pontos"       element={<CategoryPointsPage />} />
              <Route path="/resumo"                        element={<ReviewPage />} />
              <Route path="/mapa"                          element={<MapPage />} />
              <Route path="/adicionar"                     element={<AddPointPage />} />
              <Route path="/perfil"                        element={<ProfilePage />} />
              <Route path="/admin/pendentes"               element={<AdminPendingPage />} />
              <Route path="/inicio"                        element={<Navigate to="/" replace />} />
              <Route path="*"                              element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </IonApp>
  );
}

export default App;
