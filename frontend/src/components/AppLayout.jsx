import {
  IonContent,
  IonFooter,
  IonHeader,
  IonPage,
  IonToolbar,
} from "@ionic/react";
import { NavLink, Outlet } from "react-router-dom";
import RouteTransition from "./RouteTransition";

function IconHome({ active }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {active ? (
        <path
          d="M3 12L12 3l9 9v9a1 1 0 01-1 1h-5v-5h-6v5H4a1 1 0 01-1-1v-9z"
          fill="currentColor"
          stroke="none"
        />
      ) : (
        <path d="M3 12L12 3l9 9v9a1 1 0 01-1 1h-5v-5h-6v5H4a1 1 0 01-1-1v-9z" />
      )}
    </svg>
  );
}

function IconRecycle({ active }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 19H4.5A2.5 2.5 0 012 16.5V14" />
      <path d="M7 5h9.5A2.5 2.5 0 0119 7.5V10" />
      <path d="M4 7l3-3-3-3" />
      <path d="M20 17l-3 3 3 3" />
      <path d="M9 12l2 2 4-4" />
      {active && <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" opacity="0.25" />}
    </svg>
  );
}

function IconMap() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
  );
}

function IconUser({ active }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {active ? (
        <>
          <circle cx="12" cy="8" r="4" fill="currentColor" stroke="none" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="currentColor" stroke="none" opacity="0.7" />
        </>
      ) : (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </>
      )}
    </svg>
  );
}

const NAV_ITEMS = [
  { to: "/",          label: "Início",     Icon: IconHome },
  { to: "/categorias",label: "Categorias", Icon: IconRecycle },
  { to: "/mapa",      label: "Mapa",       Icon: IconMap },
  { to: "/perfil",    label: "Perfil",     Icon: IconUser },
];

export default function AppLayout() {
  return (
    <IonPage className="app-shell">
      <RouteTransition />

      <IonHeader translucent={false} className="ion-no-border">
        <IonToolbar style={{ "--background": "var(--eco-surface)", "--border-color": "var(--eco-border-subtle)" }}>
          <div className="eco-header">
            <div className="eco-header-logo">
              <div className="eco-header-icon" aria-hidden="true">🌿</div>
              <div>
                <div className="eco-header-title">EcoTrash</div>
                <div className="eco-header-subtitle">Descarte inteligente</div>
              </div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen={false} className="app-content">
        <main className="content animate-fade-in">
          <Outlet />
        </main>
      </IonContent>

      <IonFooter className="ion-no-border">
        <nav className="bottom-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
              aria-label={item.label}
            >
              {({ isActive }) => (
                <>
                  <item.Icon active={isActive} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </IonFooter>
    </IonPage>
  );
}
