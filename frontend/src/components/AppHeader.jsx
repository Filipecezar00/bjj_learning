import { createElement } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Heart, Home, LogOut, ShieldCheck } from "lucide-react";
import api from "../services/api";
import "./AppHeader.css";

export default function AppHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const handleLogout = () => {
    if (!window.confirm("Tem certeza que deseja sair?")) return;

    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Início", path: "/home", icon: Home },
    { label: "Favoritos", path: "/favorites", icon: Heart },
  ];

  if (user?.role === "admin") {
    navItems.push({ label: "Admin", path: "/admin", icon: ShieldCheck });
  }

  return (
    <header className="app-header">
      <button
        type="button"
        className="app-header-brand"
        onClick={() => navigate("/home")}
        aria-label="Ir para o início"
      >
        <img
          className="app-header-logo"
          src="/bjj_learning_favicon.png"
          alt=""
        />
        <span>BJJ Learning</span>
      </button>

      <nav className="app-header-nav" aria-label="Navegação principal">
        {navItems.map(({ label, path, icon }) => {
          const active = location.pathname === path;

          return (
            <button
              type="button"
              key={path}
              className={`app-header-nav-item${active ? " is-active" : ""}`}
              onClick={() => navigate(path)}
              aria-current={active ? "page" : undefined}
            >
              {createElement(icon, { size: 18, strokeWidth: 2 })}
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className="app-header-logout"
        onClick={handleLogout}
        aria-label="Sair da conta"
      >
        <LogOut size={18} />
        <span>Sair</span>
      </button>
    </header>
  );
}
