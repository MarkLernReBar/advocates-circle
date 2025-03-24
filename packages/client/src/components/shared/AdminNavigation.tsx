import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../theme/ThemeProvider';
import Typography from '../base/Typography';
import { Button } from '../base';
import { logout } from '../../services/auth';

const AdminNavigation: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { colors } = useTheme();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };
  
  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/admin" className="flex-shrink-0 flex items-center">
              <img 
                className="h-8 w-auto" 
                src="/images/logo.png" 
                alt="Advocacy Portal Admin" 
              />
              <div className="ml-2 hidden sm:flex flex-col">
                <Typography 
                  variant="h4" 
                  className="leading-none"
                  color={colors.primary.main}
                >
                  Advocacy Portal
                </Typography>
                <Typography 
                  variant="subtitle2" 
                  className="text-gray-600"
                >
                  Admin Dashboard
                </Typography>
              </div>
            </Link>
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            <Link 
              to="/admin" 
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                isActive('/admin') && !isActive('/admin/users') && !isActive('/admin/challenges') && !isActive('/admin/approvals') && !isActive('/admin/settings')
                  ? 'text-primary-main'
                  : 'text-neutral-600 hover:text-primary-main'
              }`}
            >
              Dashboard
            </Link>
            <Link 
              to="/admin/users" 
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                isActive('/admin/users')
                  ? 'text-primary-main'
                  : 'text-neutral-600 hover:text-primary-main'
              }`}
            >
              Users
            </Link>
            <Link 
              to="/admin/challenges" 
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                isActive('/admin/challenges')
                  ? 'text-primary-main'
                  : 'text-neutral-600 hover:text-primary-main'
              }`}
            >
              Challenges
            </Link>
            <Link 
              to="/admin/approvals" 
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                isActive('/admin/approvals')
                  ? 'text-primary-main'
                  : 'text-neutral-600 hover:text-primary-main'
              }`}
            >
              Approvals
            </Link>
            <Link 
              to="/admin/settings" 
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                isActive('/admin/settings')
                  ? 'text-primary-main'
                  : 'text-neutral-600 hover:text-primary-main'
              }`}
            >
              Settings
            </Link>
          </div>

          <div className="hidden md:flex md:items-center md:ml-6 space-x-2">
            <Link to="/admin/profile">
              <Button variant="text">My Profile</Button>
            </Link>
            <Button variant="text" className="text-red-600 hover:text-red-800" onClick={handleLogout}>
              Logout
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-neutral-400 hover:text-primary-main"
              aria-expanded="false"
              onClick={toggleMenu}
            >
              <span className="sr-only">Open main menu</span>
              <svg
                className={`${isMenuOpen ? 'hidden' : 'block'} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              <svg
                className={`${isMenuOpen ? 'block' : 'hidden'} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`${isMenuOpen ? 'block' : 'hidden'} md:hidden`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link
            to="/admin"
            className={`block px-3 py-2 rounded-md text-base font-medium ${
              isActive('/admin') && !isActive('/admin/users') && !isActive('/admin/challenges') && !isActive('/admin/approvals') && !isActive('/admin/settings')
                ? 'text-primary-main bg-background-alt' 
                : 'text-neutral-600 hover:text-primary-main hover:bg-background-alt'
            }`}
            onClick={() => setIsMenuOpen(false)}
          >
            Dashboard
          </Link>
          <Link
            to="/admin/users"
            className={`block px-3 py-2 rounded-md text-base font-medium ${
              isActive('/admin/users') 
                ? 'text-primary-main bg-background-alt' 
                : 'text-neutral-600 hover:text-primary-main hover:bg-background-alt'
            }`}
            onClick={() => setIsMenuOpen(false)}
          >
            Users
          </Link>
          <Link
            to="/admin/challenges"
            className={`block px-3 py-2 rounded-md text-base font-medium ${
              isActive('/admin/challenges') 
                ? 'text-primary-main bg-background-alt' 
                : 'text-neutral-600 hover:text-primary-main hover:bg-background-alt'
            }`}
            onClick={() => setIsMenuOpen(false)}
          >
            Challenges
          </Link>
          <Link
            to="/admin/approvals"
            className={`block px-3 py-2 rounded-md text-base font-medium ${
              isActive('/admin/approvals') 
                ? 'text-primary-main bg-background-alt' 
                : 'text-neutral-600 hover:text-primary-main hover:bg-background-alt'
            }`}
            onClick={() => setIsMenuOpen(false)}
          >
            Approvals
          </Link>
          <Link
            to="/admin/settings"
            className={`block px-3 py-2 rounded-md text-base font-medium ${
              isActive('/admin/settings') 
                ? 'text-primary-main bg-background-alt' 
                : 'text-neutral-600 hover:text-primary-main hover:bg-background-alt'
            }`}
            onClick={() => setIsMenuOpen(false)}
          >
            Settings
          </Link>
          <Link
            to="/admin/profile"
            className={`block px-3 py-2 rounded-md text-base font-medium ${
              isActive('/admin/profile') 
                ? 'text-primary-main bg-background-alt' 
                : 'text-neutral-600 hover:text-primary-main hover:bg-background-alt'
            }`}
            onClick={() => setIsMenuOpen(false)}
          >
            My Profile
          </Link>
          <button
            className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:text-red-800 hover:bg-background-alt"
            onClick={() => {
              setIsMenuOpen(false);
              handleLogout();
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavigation; 