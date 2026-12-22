import { LuLogIn, LuShieldCheck } from "react-icons/lu";
import { SIDEBAR_ITEMS } from "./navigation-items";
import { SidebarLink } from "./SidebarLink";

interface SidebarFooterProps {
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export const SidebarFooter = ({ isCollapsed, onNavigate }: SidebarFooterProps) => {
  const footerItems = SIDEBAR_ITEMS.filter((item) => item.section === "footer");

  return (
    <div className="mt-auto">
      {!isCollapsed && (
        <div className="p-3">
          <div className="border-line-strong bg-base-secondary rounded-sm border p-3">
            <div className="text-ink-primary flex items-center gap-2 font-mono text-xs">
              <LuShieldCheck className="text-ink-accent size-4 shrink-0" />
              <span>Privasi terjaga</span>
            </div>
            <p className="text-ink-secondary mt-1 text-xs leading-5">
              Gambar diproses langsung di browser dan tidak diunggah ke server.
            </p>
          </div>
        </div>
      )}

      <div className="border-line-strong border-t px-2 pt-2">
        <ul className="flex flex-col gap-1">
          {footerItems.map((item) => (
            <li key={item.to}>
              <SidebarLink
                to={item.to}
                label={item.label}
                isCollapsed={Boolean(isCollapsed)}
                icon={item.icon}
                isAvailable={item.isAvailable}
                onNavigate={onNavigate}
              />
            </li>
          ))}
          <li>
            <SidebarLink
              to="/login"
              label="Masuk"
              isCollapsed={Boolean(isCollapsed)}
              icon={LuLogIn}
              isAvailable
              onNavigate={onNavigate}
            />
          </li>
        </ul>
      </div>
    </div>
  );
};
