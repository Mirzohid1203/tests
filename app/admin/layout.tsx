"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    Users,
    BarChart2,
    LogOut,
    Menu,
    X,
    Settings,
    Bell
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const menuItems = [
        { icon: LayoutDashboard, label: "Overview", href: "/admin" },
        { icon: BookOpen, label: "Subjects", href: "/admin/subjects" },
        { icon: FileText, label: "Tests", href: "/admin/tests" },
        { icon: Users, label: "Users", href: "/admin/users" },
        { icon: BarChart2, label: "Stats", href: "/admin/stats" },
    ];

    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <div className="min-h-screen bg-slate-50 flex">
                {/* Sidebar */}
                <aside
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transition-transform duration-300 lg:static lg:translate-x-0 shadow-2xl",
                        !isSidebarOpen && "-translate-x-full"
                    )}
                >
                    <div className="h-full flex flex-col p-6">
                        <div className="flex items-center gap-3 mb-10 px-2">
                            <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
                                <span className="text-white font-bold text-xl">F</span>
                            </div>
                            <div>
                                <span className="text-xl font-bold text-white block leading-none">FastTest</span>
                                <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Admin Panel</span>
                            </div>
                        </div>

                        <nav className="flex-1 space-y-1">
                            {menuItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all group",
                                            isActive
                                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                                : "hover:bg-slate-800 hover:text-white"
                                        )}
                                    >
                                        <item.icon size={20} className={cn(isActive ? "text-white" : "text-slate-500 group-hover:text-white")} />
                                        <span className="font-semibold text-sm">{item.label}</span>
                                        {isActive && (
                                            <motion.div
                                                layoutId="active-pill"
                                                className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="mt-auto pt-6 border-t border-slate-800">
                            <button
                                onClick={() => logout()}
                                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-all font-semibold text-sm"
                            >
                                <LogOut size={20} />
                                Sign Out
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Top Header */}
                    <header className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-40">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 -ml-2 rounded-lg hover:bg-slate-50 lg:hidden"
                        >
                            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>

                        <div className="flex-1 px-6">
                            <div className="relative max-w-md hidden md:block">
                                {/* Search placeholder */}
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <button className="p-2.5 rounded-full text-slate-400 hover:bg-slate-50 hover:text-slate-600 relative">
                                <Bell size={20} />
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
                            </button>
                            <button className="p-2.5 rounded-full text-slate-400 hover:bg-slate-50 hover:text-slate-600">
                                <Settings size={20} />
                            </button>
                            <div className="h-8 w-px bg-slate-200 mx-1" />
                            <div className="flex items-center gap-3 pl-1">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold text-slate-900 leading-none mb-1">Admin</p>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Administrator</p>
                                </div>
                                <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
                                    {user?.email?.[0].toUpperCase()}
                                </div>
                            </div>
                        </div>
                    </header>

                    <main className="p-6 md:p-8 flex-1">
                        {children}
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}
