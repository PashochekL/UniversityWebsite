import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Authorize from "./pages/Authorize/Authorize";
import Profile from "./pages/Profile/Profile";
import UsefulServices from "./pages/UsefulServices/UsefulServices";
import Certificates from "./pages/Certificates/Certificates";
import Events from "./pages/Events/Events";
import CurrentEvent from "./pages/CurrentEvent/CurrentEvent";
import { AuthProvider } from "./pages/CheckAuth/AuthProvider";
import "./i18n";

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<CurrentEvent />} />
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
