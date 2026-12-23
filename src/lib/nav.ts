import { LayoutDashboard, Mail, MessagesSquare, Search, type LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  shortTitle: string;
  url: "/" | "/email" | "/research" | "/chat";
  icon: LucideIcon;
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    shortTitle: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    description: "Overview of your AI tools",
  },
  {
    title: "Smart Email Generator",
    shortTitle: "Email Generator",
    url: "/email",
    icon: Mail,
    description: "Turn a few notes into a polished, ready-to-send email in the tone you choose.",
  },
  {
    title: "AI Research Assistant",
    shortTitle: "Research Assistant",
    url: "/research",
    icon: Search,
    description: "Summarise a topic, an article or a web page into insights and next steps.",
  },
  {
    title: "AI Workplace Chatbot",
    shortTitle: "Workplace Chatbot",
    url: "/chat",
    icon: MessagesSquare,
    description: "Ask workplace questions and get practical, context-aware answers.",
  },
];
