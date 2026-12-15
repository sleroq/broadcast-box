import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import Card from "../shared/Card";
import StatusPage from "./menus/StatusPage";
import ProfilesPage from "./menus/ProfilesPage";
import ApiPage from "./menus/ApiPage";
import LoggingPage from "./menus/LoggingPage";
import { LocaleContext } from "../../providers/LocaleProvider";
import { clearAdminToken } from "./adminAuth";
const AdminFrontpage = () => {
  const navigation = useNavigate();
  const { locale } = useContext(LocaleContext)
  const [currentMenu, setCurrentMenu] = useState<string>("Status");

  const menus = [
    { name: "Status", label: locale.admin_page.menu_status, page: <StatusPage /> },
    { name: "Profiles", label: locale.admin_page.menu_profiles, page: <ProfilesPage /> },
    { name: "API", label: locale.admin_page.menu_api, page: <ApiPage />, disabled: true },
    { name: "Logging", label: locale.admin_page.menu_logging, page: <LoggingPage /> },
    { name: "Settings", label: locale.admin_page.menu_settings, disabled: true },
  ];
  const logout = () => {
    clearAdminToken();
    navigation("/");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{locale.admin_page.title}</h1>
        <button className="rounded-xl px-4 py-3 text-accent hover:bg-input" onClick={logout}>{locale.admin_page.menu_logout}</button>
      </div>
      <nav className="mb-4 flex flex-wrap gap-1" aria-label={locale.admin_page.title}>
        {menus.map(menu => (
          <button
            key={menu.name}
            className="rounded-xl px-4 py-3 text-sm font-medium text-muted enabled:hover:bg-input disabled:opacity-50 aria-pressed:bg-input aria-pressed:text-foreground"
            disabled={menu.disabled}
            aria-pressed={currentMenu === menu.name}
            onClick={() => setCurrentMenu(menu.name)}
          >
            {menu.label}
          </button>
        ))}
      </nav>
      <Card>{menus.find(menu => menu.name === currentMenu)?.page}</Card>
    </div>
  );
};

export default AdminFrontpage;
