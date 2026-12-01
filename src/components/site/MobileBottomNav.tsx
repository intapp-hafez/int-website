import { useEffect, useId, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Briefcase,
  BriefcaseBusiness,
  Info,
  Ellipsis,
  LayoutGrid,
  Lightbulb,
  FolderKanban,
  Phone,
  X,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSettings, type PageKey } from "@/lib/settings-store";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Tab = {
  to: string;
  label: string;
  icon: LucideIcon;
  page?: PageKey;
  exact?: boolean;
};

/** Routes that live behind the "More" tab. */
const MORE_ROUTES = ["/products", "/solutions", "/projects", "/contact"];

export function MobileBottomNav() {
  const { t, lang } = useI18n();
  const { settings } = useSettings();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const menuId = useId();

  // Leaving any "More" route (or the dashboard) closes the sheet.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (pathname.startsWith("/dashboard")) return null;

  const vis = settings.visibility;
  const shown = (page?: PageKey) => !page || vis[page] !== false;

  const tabs = ([
    { to: "/", label: t("nav.home"), icon: Home, exact: true },
    { to: "/services", label: t("nav.services"), icon: Briefcase, page: "services" },
    { to: "/careers", label: t("nav.careers"), icon: BriefcaseBusiness, page: "careers" },
    { to: "/about", label: t("nav.about"), icon: Info, page: "about" },
  ] as Tab[]).filter((tab) => shown(tab.page));

  const moreItems = [
    { to: "/products", label: t("nav.products"), icon: LayoutGrid, page: "products" as PageKey },
    { to: "/solutions", label: t("nav.solutions"), icon: Lightbulb, page: "solutions" as PageKey },
    { to: "/projects", label: t("nav.projects"), icon: FolderKanban, page: "projects" as PageKey },
    { to: "/contact", label: t("nav.contact"), icon: Phone, page: "contact" as PageKey },
  ].filter((item) => shown(item.page));

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to || pathname === to + "/" : pathname.startsWith(to);

  const moreActive = MORE_ROUTES.some((r) => pathname.startsWith(r));
  const cols = tabs.length + (moreItems.length ? 1 : 0);

  if (cols === 0) return null;

  return (
    <nav
      aria-label={lang === "ar" ? "تنقل الجوال" : "Mobile navigation"}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur border-t shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.to, tab.exact);
          return (
            <li key={tab.to}>
              <Link
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] transition-colors ${
                  active ? "text-accent" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span
                  className={`h-8 w-8 rounded-2xl flex items-center justify-center transition-all ${
                    active ? "bg-accent/15 scale-110" : ""
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-medium truncate max-w-[64px]">{tab.label}</span>
              </Link>
            </li>
          );
        })}

        {moreItems.length > 0 && (
          <li>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={menuId}
                  aria-current={moreActive ? "page" : undefined}
                  className={`flex w-full flex-col items-center justify-center gap-1 py-2 text-[10px] transition-colors ${
                    moreActive || open ? "text-accent" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`h-8 w-8 rounded-2xl flex items-center justify-center transition-all ${
                      moreActive || open ? "bg-accent/15 scale-110" : ""
                    }`}
                  >
                    <Ellipsis className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{t("nav.more")}</span>
                </button>
              </SheetTrigger>
              <SheetContent
                id={menuId}
                side="bottom"
                className="h-auto max-h-[80vh] overflow-y-auto rounded-t-3xl border-t bg-card px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
              >
                <SheetHeader className="pb-2 text-start">
                  <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-muted" aria-hidden="true" />
                  <SheetTitle className="text-start text-base">
                    {lang === "ar" ? "المزيد" : "More"}
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    {lang === "ar" ? "روابط صفحات إضافية" : "Additional page links"}
                  </SheetDescription>
                </SheetHeader>
                <ul className="flex flex-col gap-1">
                  {moreItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.to);
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-2xl px-3 py-3.5 text-sm font-medium transition-colors ${
                            active
                              ? "bg-accent/15 text-accent"
                              : "text-foreground hover:bg-accent/10 hover:text-accent"
                          }`}
                        >
                          <span className="h-9 w-9 shrink-0 rounded-xl bg-accent/10 flex items-center justify-center">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="flex-1 text-start">{item.label}</span>
                          {active && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <SheetClose asChild>
                  <button
                    type="button"
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl border py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{lang === "ar" ? "إغلاق" : "Close"}</span>
                  </button>
                </SheetClose>
              </SheetContent>
            </Sheet>
          </li>
        )}
      </ul>
    </nav>
  );
}
