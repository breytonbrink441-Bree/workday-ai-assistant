import { Link, useRouterState } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAV_ITEMS } from "@/lib/nav";

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [home, ...tools] = NAV_ITEMS;

  const renderItem = (item: (typeof NAV_ITEMS)[number]) => (
    <SidebarMenuItem key={item.url}>
      <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title} className="h-10">
        <Link to={item.url} onClick={() => setOpenMobile(false)}>
          <item.icon />
          <span>{item.shortTitle}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border">
        <Link to="/" onClick={() => setOpenMobile(false)} className="flex items-center gap-2.5 overflow-hidden px-1">
          <BrandMark className={collapsed ? "size-6 rounded-md [&_svg]:size-4" : ""} />
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-sm font-semibold text-foreground">AI Workplace</span>
              <span className="block truncate text-xs text-muted-foreground">Productivity Assistant</span>
            </span>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>{home ? renderItem(home) : null}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>AI tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{tools.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter className="p-3">
          <div className="rounded-lg border border-sidebar-border bg-surface p-3 text-xs leading-relaxed text-muted-foreground">
            <p className="mb-1 flex items-center gap-1.5 font-medium text-foreground">
              <ShieldCheck className="size-3.5 text-primary" /> Responsible AI
            </p>
            AI output can be wrong. Review it before you use it, and keep confidential data out.
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
