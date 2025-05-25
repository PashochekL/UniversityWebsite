import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Authorize from "./pages/Authorize/Authorize";
import Profile from "./pages/Profile/Profile";
import './i18n';

const App = () => {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Authorize />} />
                <Route path="/profile" element={<Profile />} />
            </Routes>
        </Router>
    );
};

export default App;
