import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Authorize from "./pages/Authorize/Authorize";
import Profile from "./pages/Profile/Profile";
import UsefulServices from "./pages/UsefulServices/UsefulServices";
import Certificates from "./pages/Certificates/Certificates";
import Events from "./pages/Events/Events";
import { AuthProvider } from "./pages/CheckAuth/AuthProvider";
import "./i18n";

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Events />} />
          <Route path="/login" element={<Authorize />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/useful-services" element={<UsefulServices />} />
          <Route path="/certificates" element={<Certificates />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
