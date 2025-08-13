import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiHome, FiEdit3, FiBookOpen, FiFileText, FiMosque, FiDatabase } = FiIcons;

function Sidebar() {
  const navItems = [
    { to: '/', icon: FiHome, label: 'Dashboard' },
    { to: '/builder', icon: FiEdit3, label: 'Khutbah Builder' },
    { to: '/library', icon: FiBookOpen, label: 'My Library' },
    { to: '/templates', icon: FiFileText, label: 'Templates' },
    { to: '/content', icon: FiDatabase, label: 'Content Library' }
  ];

  return (
    <motion.aside 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 bg-white border-r border-gray-200 flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <SafeIcon icon={FiMosque} className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 font-arabic">المنبر</h1>
            <p className="text-sm text-gray-600">Al-Minbar</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <SafeIcon icon={item.icon} className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          "And whoever relies upon Allah - then He is sufficient for him."
          <br />
          <span className="font-arabic">وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ</span>
        </p>
      </div>
    </motion.aside>
  );
}

export default Sidebar;