import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Authorize/Authorize.tsx";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </Router>
  );
};

export default App;