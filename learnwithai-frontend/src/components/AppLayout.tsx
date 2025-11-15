import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LayoutDashboard, Folder, User, PanelLeftClose, PanelLeftOpen, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "./ThemeToggle";

const AppLayout: React.FC = () => {
    const { logout } = useAuth();
    const { profile, isLoading } = useProfile();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

    return (
        <TooltipProvider>
            <div className="flex min-h-screen w-full bg-background">
                {/* --- Mobile Menu Overlay --- */}
                {isMobileMenuOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/50 md:hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                )}

                {/* --- Sidebar --- */}
                <aside className={cn(
                    "fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-all duration-300 ease-in-out",
                    isSidebarCollapsed ? "w-[70px]" : "w-[280px]",
                    "hidden md:flex",
                    isMobileMenuOpen && "flex md:hidden"
                )}>
                    {/* Logo Section */}
                    <div className={cn(
                        "flex h-[60px] items-center border-b transition-all duration-200",
                        isSidebarCollapsed ? "px-4 justify-center" : "px-6"
                    )}>
                        <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-lg">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <span className="text-sm font-bold">L</span>
                            </div>
                            {!isSidebarCollapsed && <span>Learn with AI</span>}
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 grid items-start p-4 gap-2">
                        {navItems.map(item => (
                            <NavLink key={item.to} to={item.to} onClick={() => setIsMobileMenuOpen(false)}>
                                {({ isActive }) => (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <span className={navLinkClasses(isActive, isSidebarCollapsed)}>
                                                <item.icon className="h-5 w-5 flex-shrink-0" />
                                                {!isSidebarCollapsed && (
                                                    <span className="truncate">{item.label}</span>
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

                    {/* Footer Section */}
                    <div className="p-4 border-t">
                        <ThemeToggle />
                    </div>
                </aside>

                {/* --- Main Content --- */}
                <div className={cn(
                    "flex flex-col flex-1 transition-all duration-300 ease-in-out",
                    isSidebarCollapsed ? "md:ml-[70px]" : "md:ml-[280px]"
                )}>
                    {/* Header */}
                    <header className="sticky top-0 z-30 flex h-[60px] items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6">
                        {/* Mobile Menu Button */}
                        <Button
                            variant="outline"
                            size="icon"
                            className="md:hidden"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            <PanelLeftOpen className="h-5 w-5" />
                        </Button>

                        {/* Desktop Toggle Button */}
                        <Button
                            variant="outline"
                            size="icon"
                            className="hidden md:flex"
                            onClick={toggleSidebar}
                        >
                            {isSidebarCollapsed ? (
                                <PanelLeftOpen className="h-5 w-5" />
                            ) : (
                                <PanelLeftClose className="h-5 w-5" />
                            )}
                        </Button>

                        <div className="flex-1" />

                        {/* Theme Toggle */}
                        <ThemeToggle />

                        {/* User Dropdown */}
                        {!isLoading && profile && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={profile.avatar || ''} alt={profile.username} />
                                            <AvatarFallback>{getUserInitials()}</AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56" align="end" forceMount>
                                    <div className="flex items-center justify-start gap-2 p-2">
                                        <div className="flex flex-col space-y-1 leading-none">
                                            <p className="font-medium">
                                                {profile.username}
                                            </p>
                                        </div>
                                    </div>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link to="/profile" className="flex items-center gap-2">
                                            <User className="h-4 w-4" />
                                            Profile
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={logout} className="flex items-center gap-2 text-red-600">
                                        <LogOut className="h-4 w-4" />
                                        Log out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </header>

                    {/* Main Content Area */}
                    <main className="flex-1 p-6">
                        <Outlet />
                    </main>
                </div>
            </div>
        </TooltipProvider>
    );
};

export default AppLayout;