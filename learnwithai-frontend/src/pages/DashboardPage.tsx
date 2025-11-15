import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const DashboardPage: React.FC = () => {
    const { logout } = useAuth();
    
    return (
        <div className="container mx-auto p-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <Button variant="outline" onClick={logout}>Logout</Button>
            </div>
            <p className="mt-4">Welcome, you are logged in!</p>
            <div className="mt-6">
                <Link to="/assets">
                    <Button>Manage My Assets</Button>
                </Link>
            </div>
        </div>
    );
};

export default DashboardPage;