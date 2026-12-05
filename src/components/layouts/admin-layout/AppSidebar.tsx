import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarRail,
  Sidebar,
} from "../../ui/sidebar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../../ui/sheet";
// import logo from "../../../assets/images/soibi.png";
import { Toaster } from "sonner";
import { LogOut, Menu } from "lucide-react";

// Normal state icons
import usersIcon from "../../../assets/images/users.svg";
import contentIcon from "../../../assets/images/content.svg";
import projectIcon from "../../../assets/images/project.svg";
import researchIcon from "../../../assets/images/research.svg";

// Active state images
import activeIcon1 from "../../../assets/images/1.svg";
import activeIcon2 from "../../../assets/images/2.svg";
import activeIcon3 from "../../../assets/images/3.svg";
import activeIcon4 from "../../../assets/images/4.svg";

import { useQuery } from "@tanstack/react-query";
import { getAdminContacts } from "@/api/requests/contact";
import { logout } from "@/lib/auth-storage";

type NavItem = {
  title: string;
  url: string;
  iconNormal: string;
  iconActive: string;
  badge?: number;
};

const navMain: { title: string; items: NavItem[] }[] = [
  {
    title: "Studio",
    items: [
      {
        title: "Dashboard",
        url: "/home",
        iconNormal: usersIcon,
        iconActive: activeIcon1,
      },
      {
        title: "Studio Bookings",
        url: "/bookings",
        iconNormal: projectIcon,
        iconActive: activeIcon3,
      },
        {
        title: "Makeup Bookings",
        url: "/makeup-booking",
        iconNormal: projectIcon,
        iconActive: activeIcon3,
      },
      // {
      //   title: "Clients",
      //   url: "/clients",
      //   iconNormal: usersIcon,
      //   iconActive: activeIcon1,
      // },
    ],
  },
  // {
  //   title: "Photography workflow",
  //   items: [
  //     {
  //       title: "Photo Selection",
  //       url: "/selections",
  //       iconNormal: researchIcon,
  //       iconActive: activeIcon4,
  //     },
  //     {
  //       title: "Photo Editing",
  //       url: "/editing",
  //       iconNormal: projectIcon,
  //       iconActive: activeIcon3,
  //     },
  //     {
  //       title: "Final Galleries",
  //       url: "/galleries",
  //       iconNormal: contentIcon,
  //       iconActive: activeIcon2,
  //     },
  //   ],
  // },
  {
    title: "Website",
    items: [
      {
        title: "Hero",
        url: "/hero",
        iconNormal: projectIcon,
        iconActive: activeIcon3,
      },
      {
        title: "About",
        url: "/about",
        iconNormal: projectIcon,
        iconActive: activeIcon3,
      },
      // {
      //   title: "Collections",
      //   url: "/collections",
      //   iconNormal: researchIcon,
      //   iconActive: activeIcon4,
      // },
      // {
      //   title: "Products",
      //   url: "/products",
      //   iconNormal: projectIcon,
      //   iconActive: activeIcon3,
      // },
      {
        title: "Moments",
        url: "/moments",
        iconNormal: contentIcon,
        iconActive: activeIcon2,
      },
      {
        title: "Blogs",
        url: "/content-management",
        iconNormal: contentIcon,
        iconActive: activeIcon2,
      },
      {
        title: "Gallery",
        url: "/gallery",
        iconNormal: researchIcon,
        iconActive: activeIcon4,
      },
      {
        title: "Services",
        url: "/services",
        iconNormal: projectIcon,
        iconActive: activeIcon3,
      },
      // {
      //   title: "Website Content",
      //   url: "/content",
      //   iconNormal: contentIcon,
      //   iconActive: activeIcon2,
      // },
      {
        title: "Testimonials & Ratings",
        url: "/testimonials",
        iconNormal: usersIcon,
        iconActive: activeIcon1,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      // {
      //   title: "User Management",
      //   url: "/user",
      //   iconNormal: contentIcon,
      //   iconActive: activeIcon2,
      // },
      // {
      //   title: "Cart",
      //   url: "/cart",
      //   iconNormal: projectIcon,
      //   iconActive: activeIcon3,
      // },
      {
        title: "Enquiries",
        url: "/user",
        iconNormal: contentIcon,
        iconActive: activeIcon2,
      },
      // {
      //   title: "Payments & Income",
      //   url: "/payments",
      //   iconNormal: researchIcon,
      //   iconActive: activeIcon4,
      // },
      // {
      //   title: "Notifications",
      //   url: "/notifications",
      //   iconNormal: projectIcon,
      //   iconActive: activeIcon3,
      // },
      // {
      //   title: "Email Templates",
      //   url: "/email",
      //   iconNormal: contentIcon,
      //   iconActive: activeIcon2,
      // },
    ],
  },
  {
    title: "Super admin",
    items: [
      {
        title: "Staff & Performance",
        url: "/staff",
        iconNormal: usersIcon,
        iconActive: activeIcon1,
      },
      {
        title: "Settings",
        url: "/settings",
        iconNormal: projectIcon,
        iconActive: activeIcon3,
      },
    ],
  },
  // Old entries kept for reference:
  // { title: "Quotes", url: "/quotes" },
  // { title: "Analytics", url: "/analytics" },
  // { title: "Newsletter", url: "/newsletter" },
];

/* Shared hooks */
function useHasUnreadContact() {
  const { data } = useQuery({
    queryKey: ["contact"],
    queryFn: getAdminContacts,
    staleTime: 1000 * 60 * 5,
  });

  return (
    data?.some((contact: { isRead?: boolean }) => contact.isRead === false) ??
    false
  );
}

function useLogout() {
  const navigate = useNavigate();

  return () => {
    void logout().finally(() => navigate("/"));
  };
}

/* Mobile sidebar content (same look as the desktop sidebar) */
function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const handleLogout = useLogout();
  const hasUnreadContact = useHasUnreadContact();

  return (
    <div className="flex h-screen flex-col bg-[#2c2825] text-[#f7f0e8]">
      {/* Header */}
      <SheetTrigger asChild>
        <button aria-label="Open menu" className="text-white/60">
          <Menu />
        </button>
      </SheetTrigger>
      <div className="flex items-center gap-2 border-b border-white/10 px-7 pb-6 pt-8">
        {/* <img src={logo} alt="logo" /> */}
        ALEVA
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        {navMain.map((group) => (
          <div key={group.title}>
            <p className="mb-2 mt-5 px-3 text-[8px] font-medium uppercase tracking-[0.24em] text-white/30 first:mt-0">
              {group.title}
            </p>
            <ul className="flex flex-col space-y-1">
              {group.items.map((item) => {
                const isActive =
                  item.url === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.url);

                return (
                  <li key={item.title}>
                    <Link
                      to={item.url}
                      onClick={onNavigate}
                      className={`group flex items-center gap-3.5 border px-3.5 py-2.5 transition-all ${
                        isActive
                          ? "border-[#c89f72]/35 bg-[#c89f72]/15"
                          : "border-transparent hover:bg-white/[0.05]"
                      }`}
                    >
                      <img
                        src={isActive ? item.iconActive : item.iconNormal}
                        alt=""
                        className={`h-[17px] w-[17px] ${
                          isActive ? "" : "opacity-60 group-hover:opacity-100"
                        }`}
                      />

                      <span
                        className={`flex-1 text-[12px] ${
                          isActive
                            ? "text-white"
                            : "text-white/55 group-hover:text-white"
                        }`}
                      >
                        {item.title}
                      </span>

                      {item.title === "User Management" && hasUnreadContact && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#c89f72]" />
                      )}

                      {item.badge && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c89f72] px-1 text-[10px] font-semibold text-[#2c2825]">
                          {item.badge}
                        </span>
                      )}

                      {isActive && (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c89f72]" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-white/10 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3.5 border border-transparent px-3.5 py-2.5 text-[12px] text-[#d98a72] transition-colors hover:bg-white/[0.05]"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </div>
  );
}

export function MobileSidebarTrigger() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button aria-label="Open menu">
          <Menu />
        </button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-72 border-none bg-[#2c2825] p-0 [&>button]:text-white"
      >
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>

        <NavContent
          onNavigate={() =>
            document.dispatchEvent(
              new KeyboardEvent("keydown", { key: "Escape" })
            )
          }
        />
      </SheetContent>
    </Sheet>
  );
}

/* Desktop sidebar */
export function AppSidebar() {
  const { pathname } = useLocation();
  const handleLogout = useLogout();
  const hasUnreadContact = useHasUnreadContact();

  return (
    <Sidebar className="border-r   border-[#d9cfbf]">
      <SidebarHeader className="border-b border-white/10 bg-[#2c2825] px-7 pb-6 pt-8">
        <div className="flex items-center gap-2">
          {/* <img src={logo} alt="logo" /> */}<p className="text-white text-3xl">ALEVA</p>
          <div></div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 bg-[#2c2825] pt-5 text-[#f7f0e8]">
        {navMain.map((group) => (
          <SidebarGroup key={group.title} className="px-4 py-0">
            <SidebarGroupLabel className="mb-2 mt-5 h-auto rounded-none px-3 text-[8px] font-medium uppercase tracking-[0.24em] text-white/30">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const isActive =
                    item.url === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.url);

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className="group h-auto gap-3.5 rounded-none border border-transparent px-3.5 py-2.5 transition-all hover:bg-white/[0.05]! data-[active=true]:border-[#c89f72]/35 data-[active=true]:bg-[#c89f72]/15!"
                      >
                        <Link to={item.url} className="flex items-center gap-3.5">
                          <img
                            src={isActive ? item.iconActive : item.iconNormal}
                            alt=""
                            className={`h-[17px] w-[17px] ${
                              isActive
                                ? ""
                                : "opacity-60 group-hover:opacity-100"
                            }`}
                          />

                          <span
                            className={`flex-1 text-[12px] font-normal ${
                              isActive
                                ? "text-white"
                                : "text-white/55 group-hover:text-white"
                            }`}
                          >
                            {item.title}
                          </span>

                          {item.title === "User Management" &&
                            hasUnreadContact && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-[#c89f72]" />
                            )}

                          {item.badge && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c89f72] px-1 text-[10px] font-semibold text-[#2c2825]">
                              {item.badge}
                            </span>
                          )}

                          {isActive && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c89f72]" />
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            classNames: {
              success:
                "!bg-[#fffaf3] !border !border-[#d8cdbd] !text-[#2c2825] !rounded-none",
              error:
                "!bg-[#fffaf3] !border !border-[#a65d45]/40 !text-[#9b513d] !rounded-none",
            },
            style: { zIndex: 9999 },
          }}
          style={{ zIndex: 9999 } as React.CSSProperties}
        />
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 bg-[#2c2825] p-4">
        <SidebarMenu className="bg-[#2c2825]">
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              className="h-auto gap-3.5 rounded-none border border-transparent bg-[#2c2825] px-3.5 py-2.5 text-[12px] text-[#d98a72] hover:bg-white/[0.05] hover:text-[#d98a72]"
            >
              <LogOut size={16} />
              <span className="text-[12px] font-normal">Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}