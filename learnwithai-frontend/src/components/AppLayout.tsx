import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { CreateCourseWizard } from './wizards/CreateCourseWizard';
import { LayoutDashboard, Folder, User, PanelLeftOpen, PanelLeftClose, LogOut, PlusCircle, Search, Bell, ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "./ThemeToggle";

const AppLayout: React.FC = () => {
    const { logout } = useAuth();
    const { profile, isLoading } = useProfile();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const navigate = useNavigate();

    // حفظ حالة الشريط الجانبي في localStorage
    useEffect(() => {
        const savedCollapsed = localStorage.getItem('sidebar-collapsed');
        if (savedCollapsed !== null) {
            setIsSidebarCollapsed(JSON.parse(savedCollapsed));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('sidebar-collapsed', JSON.stringify(isSidebarCollapsed));
    }, [isSidebarCollapsed]);

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    const handleCourseCreated = (newCourse: any) => {
        setIsWizardOpen(false);
        // Navigate to dashboard if not already there, or force refresh via navigation trick or simple reload for now to ensure consistency
        if (window.location.pathname === '/dashboard') {
            window.location.reload();
        } else {
            navigate('/dashboard');
        }
    };

    const navLinkClasses = (isActive: boolean, isCollapsed: boolean) =>
        cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all duration-200 hover:text-primary hover:bg-muted/50",
            isActive && "text-primary bg-muted font-medium",
            isCollapsed && "justify-center px-2"
        );

    const navItems = [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { to: "/assets", icon: Folder, label: "My Assets" },
        { to: "/profile", icon: User, label: "My Profile" },
    ];

    const getUserInitials = () => {
        return profile?.username?.[0]?.toUpperCase() || 'U';
    };

    // Calendar Component (Functional)
    const CalendarWidget = () => {
        const today = new Date();
        const currentMonth = today.toLocaleString('default', { month: 'short' });
        const currentYear = today.getFullYear();
        const currentDay = today.getDate();

        // Simple calendar logic
        const daysInMonth = new Date(currentYear, today.getMonth() + 1, 0).getDate();
        const firstDayOfMonth = new Date(currentYear, today.getMonth(), 1).getDay(); // 0 = Sunday
        // Adjust for Mon start if needed, but let's stick to standard Sun=0 or Mon=1 
        // Header says Mon Tue Wed... So 1=Mon.
        const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

        const days = [];
        // Empty slots
        for (let i = 0; i < startOffset; i++) {
            days.push(<div key={`empty-${i}`} className="p-2"></div>);
        }
        // Days
        for (let d = 1; d <= daysInMonth; d++) {
            const isToday = d === currentDay;
            days.push(
                <div
                    key={d}
                    className={cn(
                        "p-2 text-sm font-medium rounded-full w-8 h-8 flex items-center justify-center mx-auto cursor-pointer transition-all",
                        isToday
                            ? "bg-[#4F46E5] text-white shadow-lg shadow-indigo-200"
                            : "text-slate-600 hover:bg-slate-100"
                    )}
                >
                    {d}
                </div>
            );
        }

        return (
            <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800">{currentMonth} {currentYear}</h3>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-6 w-6"><ChevronLeft className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6"><ChevronRight className="h-4 w-4" /></Button>
                    </div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400 mb-2">
                    <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                    {days}
                </div>
            </div>
        );
    };

    return (
        <TooltipProvider>
            <div className="flex min-h-screen w-full bg-[#F3F4F6]">
                {/* --- Mobile Menu Overlay --- */}
                {isMobileMenuOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/50 md:hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                )}

                {/* --- Left Sidebar --- */}
                <aside className={cn(
                    "fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-[#2D3083] text-white transition-all duration-300 ease-in-out", // Updated BG color to match image (approx purple/blue)
                    isSidebarCollapsed ? "w-[70px]" : "w-[280px]",
                    "hidden md:flex",
                    isMobileMenuOpen && "flex md:hidden"
                )}>
                    {/* Logo Section */}
                    <div className={cn(
                        "flex h-[80px] items-center transition-all duration-200",
                        isSidebarCollapsed ? "justify-center" : "px-8"
                    )}>
                        <Link to="/dashboard" className="flex items-center gap-2 font-bold text-2xl tracking-tight">
                            {!isSidebarCollapsed ? <span>ē Coursie</span> : <span>ē</span>}
                        </Link>
                    </div>

                    {/* Create Course Button (Moved here) */}
                    {!isSidebarCollapsed && (
                        <div className="px-6 mb-6">
                            <Button
                                onClick={() => setIsWizardOpen(true)}
                                className="w-full bg-white/10 hover:bg-white/20 text-white border-0 justify-start gap-3 h-12 rounded-xl"
                            >
                                <PlusCircle className="h-5 w-5" />
                                <span>Create New Course</span>
                            </Button>
                        </div>
                    )}
                    {isSidebarCollapsed && (
                        <div className="px-2 mb-6 flex justify-center">
                            <Button
                                onClick={() => setIsWizardOpen(true)}
                                size="icon"
                                className="bg-white/10 hover:bg-white/20 text-white border-0 h-10 w-10 rounded-xl"
                            >
                                <PlusCircle className="h-5 w-5" />
                            </Button>
                        </div>
                    )}

                    {/* Navigation */}
                    <nav className="flex-1 grid items-start px-4 gap-2">
                        {navItems.map(item => (
                            <NavLink key={item.to} to={item.to} onClick={() => setIsMobileMenuOpen(false)}>
                                {({ isActive }) => (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <span className={cn(
                                                "flex items-center gap-4 rounded-xl px-4 py-3 transition-all duration-200",
                                                isActive ? "bg-white/10 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5",
                                                isSidebarCollapsed && "justify-center px-2"
                                            )}>
                                                <item.icon className="h-5 w-5 flex-shrink-0" />
                                                {!isSidebarCollapsed && (
                                                    <span className="truncate text-sm">{item.label}</span>
                                                )}
                                            </span>
                                        </TooltipTrigger>
                                        {isSidebarCollapsed && (
                                            <TooltipContent side="right">
                                                <p>{item.label}</p>
                                            </TooltipContent>
                                        )}
                                    </Tooltip>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Footer Section (Settings etc) */}
                    <div className="p-6 mt-auto">
                        {!isSidebarCollapsed && (
                            <div className="bg-white/10 rounded-xl p-4 flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-bold">
                                    {getUserInitials()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{profile?.username}</p>
                                    <p className="text-xs text-white/50 truncate">Premium Plan</p>
                                </div>
                                <LogOut className="h-4 w-4 text-white/50 cursor-pointer hover:text-white" onClick={logout} />
                            </div>
                        )}
                    </div>
                </aside>

                {/* --- Main Layout Container (Content + Right Sidebar) --- */}
                <div className={cn(
                    "flex flex-1 transition-all duration-300 ease-in-out",
                    isSidebarCollapsed ? "md:ml-[70px]" : "md:ml-[280px]"
                )}>
                    {/* Main Content Area */}
                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                        {/* Header (Top Bar with Search etc - replicating image style simple header) */}
                        <header className="flex h-[80px] items-center justify-between px-8 bg-transparent">
                            {/* Mobile Toggle */}
                            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                                <PanelLeftOpen className="h-6 w-6 text-slate-600" />
                            </Button>

                            {/* Title or Breadcrumbs */}
                            <div className="hidden md:block">
                                {/* Only show if needed, otherwise clean */}
                            </div>

                            {/* Top Right Actions */}
                            <div className="flex items-center gap-4 ml-auto">
                                <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400">
                                    <Search className="h-5 w-5" />
                                </div>
                                <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 relative">
                                    <Bell className="h-5 w-5" />
                                    <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
                                </div>
                            </div>
                        </header>

                        <main className="flex-1 overflow-y-auto px-8 pb-8">
                            <Outlet />
                        </main>
                    </div>

                    {/* --- Right Sidebar (Widgets) --- */}
                    <aside className="hidden xl:flex w-[350px] flex-col border-l bg-white/50 p-8 gap-8 overflow-y-auto">

                        {/* User Profile Widget (Top Right) */}
                        <div className="flex items-center gap-4 justify-end mb-4">
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-900">{profile?.username}</p>
                                <p className="text-xs text-slate-500">Student</p>
                            </div>
                            <Avatar className="h-12 w-12 border-2 border-white shadow-md">
                                <AvatarImage src={profile?.avatar || ''} />
                                <AvatarFallback>{getUserInitials()}</AvatarFallback>
                            </Avatar>
                        </div>

                        {/* Calendar Widget */}
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center justify-between">
                                Calendar
                                <MoreHorizontal className="h-5 w-5 text-slate-400" />
                            </h3>
                            <CalendarWidget />
                        </div>

                        {/* Online Users omitted as requested */}

                        {/* Schedule / Upcoming (Filling space) */}
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center justify-between">
                                Upcoming Classes
                            </h3>
                            <div className="space-y-4">
                                <div className="flex gap-4 items-start p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                    <div className="min-w-[50px] text-center">
                                        <p className="text-xs text-slate-400 font-bold uppercase">Nov</p>
                                        <p className="text-lg font-bold text-indigo-600">10</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">Design Systems</p>
                                        <p className="text-xs text-slate-500 mt-1">10:00 AM - 11:30 AM</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 items-start p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                    <div className="min-w-[50px] text-center">
                                        <p className="text-xs text-slate-400 font-bold uppercase">Nov</p>
                                        <p className="text-lg font-bold text-pink-500">12</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">React Advanced</p>
                                        <p className="text-xs text-slate-500 mt-1">09:00 AM - 10:30 AM</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </aside>
                </div>

                <CreateCourseWizard
                    isOpen={isWizardOpen}
                    onOpenChange={setIsWizardOpen}
                    onCourseCreated={handleCourseCreated}
                />
            </div>
        </TooltipProvider>
    );
};

export default AppLayout;