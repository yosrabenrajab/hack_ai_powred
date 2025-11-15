import React from 'react';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
    return (
        <div>
            <h1>Welcome to Learn with AI</h1>
            <p>Please <Link to="/login">login</Link> or <Link to="/register">register</Link>.</p>
        </div>
    );
};

export default HomePage;