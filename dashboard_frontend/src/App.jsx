import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Trends from "./pages/Trends";
import Sentiment from "./pages/Sentiment";
import Forecast from "./pages/Forecast";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Use Layout for all pages */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="trends" element={<Trends />} />
          <Route path="sentiment" element={<Sentiment />} />
          <Route path="forecast" element={<Forecast />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
