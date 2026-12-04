import Container from "@/components/shared/inputs/Container";
import { SidebarInset, SidebarProvider } from "../../ui/sidebar";
import { AppSidebar, MobileSidebarTrigger } from "./AppSidebar";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  return (
    <SidebarProvider>
     <div className="hidden lg:flex">
     <AppSidebar />
     </div>

      <SidebarInset className="bg-[#FAFAF8]">
        <header className="flex items-center px-4 py-3 lg:hidden">
          <MobileSidebarTrigger />
        </header>

        <Container className="bg-[#eee3d5] min-h-screen py-6">
          <Outlet />
        </Container>
      </SidebarInset>
    </SidebarProvider>
  );
}
