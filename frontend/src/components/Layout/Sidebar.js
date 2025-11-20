import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Ticket,
  Plus,
  User,
  Users,
  Activity,
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const { user } = useAuth();

  const menuItems = [
    {
      path: '/dashboard',
      icon: <LayoutDashboard size={20} />,
      label: 'Dashboard',
      roles: ['customer', 'agent', 'admin'],
    },
    {
      path: '/tickets',
      icon: <Ticket size={20} />,
      label: 'All Tickets',
      roles: ['customer', 'agent', 'admin'],
    },
    {
      path: '/tickets/new',
      icon: <Plus size={20} />,
      label: 'Create Ticket',
      roles: ['customer'], // Only customers can create tickets
    },
    {
      path: '/profile',
      icon: <User size={20} />,
      label: 'Profile',
      roles: ['customer', 'agent', 'admin'],
    },
    {
      path: '/admin/users',
      icon: <Users size={20} />,
      label: 'User Management',
      roles: ['admin'],
    },
    {
      path: '/admin/audit',
      icon: <Activity size={20} />,
      label: 'Audit Trail',
      roles: ['admin'],
    },
  ];

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <ul className="sidebar-menu">
          {filteredMenuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  isActive ? 'sidebar-link active' : 'sidebar-link'
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
