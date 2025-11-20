// Enhanced Layout.jsx with animations, collapsible sidebar, improved colors, and professional UI
import { Outlet, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  MessageCircle,
  LineChart,
  Menu,
  X,
} from "lucide-react";

export default function Layout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard /> },
    { name: "Trends", path: "/trends", icon: <TrendingUp /> },
    { name: "Sentiment", path: "/sentiment", icon: <MessageCircle /> },
    { name: "Forecast", path: "/forecast", icon: <LineChart /> },
  ];

  return (
    <div className="flex bg-gray-50 min-h-screen w-full">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 70 : 250 }}
        className="bg-white shadow-xl h-screen sticky top-0 flex flex-col transition-all"
      >
        <div className="flex items-center justify-between p-4 border-b">
          {!collapsed && <h1 className="text-xl font-bold text-gray-800">BrandInsight</h1>}
          <button onClick={() => setCollapsed(!collapsed)}>{collapsed ? <Menu /> : <X />}</button>
        </div>

        <nav className="mt-4 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.name} to={item.path}>
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className={`flex items-center gap-3 p-3 mx-3 rounded-xl cursor-pointer transition-all ${
                    active ? "bg-blue-600 text-white shadow" : "text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {item.icon}
                  {!collapsed && <span className="font-medium">{item.name}</span>}
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-4 bg-white rounded-2xl shadow-sm border"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}