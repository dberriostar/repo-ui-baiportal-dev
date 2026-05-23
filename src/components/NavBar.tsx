import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { useMsal } from '@azure/msal-react';
import { useAuth } from '../hooks/useAuth';
import { DEV_BYPASS_AUTH } from '../lib/msalConfig';

const NAV_TABS = [
  { to: '/', label: 'BAI Agents' },
  { to: '/knowledge', label: 'Knowledge Portal' },
  { to: '/aiops', label: 'AIOps' },
  { to: '/news', label: 'Trending News' },
];

export function NavBar() {
  const { instance } = useMsal();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSignOut() {
    if (DEV_BYPASS_AUTH) {
      navigate('/');
      return;
    }
    instance.logoutRedirect();
  }

  return (
    <nav className="sticky top-0 z-40 bg-bs-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center h-14 gap-6">
        {/* Logo */}
        <NavLink to="/" className="flex items-center flex-shrink-0">
          <img
            src="/brightstar-logo.png"
            alt="Brightstar.AI"
            className="h-7 w-auto object-contain"
          />
        </NavLink>

        {/* Desktop tabs */}
        <div className="hidden md:flex items-stretch flex-1 h-full">
          {NAV_TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                `nav-tab${isActive ? ' active' : ''}`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>

        <div className="flex-1 md:hidden" />

        {/* User menu */}
        {user && (
          <Menu as="div" className="relative">
            <MenuButton className="flex items-center gap-2 focus:outline-none">
              <div className="w-8 h-8 rounded-full bg-bs-blue flex items-center justify-center">
                <span className="text-white text-xs font-semibold">{user.initials}</span>
              </div>
              <span className="text-white text-sm hidden sm:block">{user.name.split(' ')[0]}</span>
              <svg className="w-3.5 h-3.5 text-gray-400 hidden sm:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </MenuButton>
            <MenuItems className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 focus:outline-none">
              <div className="px-3 py-2 border-b border-gray-100">
                <p className="text-xs font-medium text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
              <MenuItem>
                {({ focus }) => (
                  <button
                    className={`w-full text-left px-3 py-2 text-sm text-gray-700 ${focus ? 'bg-gray-50' : ''}`}
                  >
                    Profile
                  </button>
                )}
              </MenuItem>
              <MenuItem>
                {({ focus }) => (
                  <button
                    onClick={handleSignOut}
                    className={`w-full text-left px-3 py-2 text-sm text-red-600 ${focus ? 'bg-gray-50' : ''}`}
                  >
                    Sign Out
                  </button>
                )}
              </MenuItem>
            </MenuItems>
          </Menu>
        )}

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-gray-300 hover:text-white ml-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-bs-navy border-t border-white/10 pb-2">
          {NAV_TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-5 py-3 text-sm font-medium transition-colors ${
                  isActive ? 'text-bs-blue border-l-2 border-bs-blue pl-4' : 'text-gray-300 hover:text-white'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
}
