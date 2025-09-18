import { NavLink, Link } from 'react-router-dom';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import { useAuth } from '../hooks/useAuth.js';

const linkClasses = ({ isActive }) =>
  classNames('rounded-md px-3 py-2 text-sm font-medium transition', {
    'bg-primary text-white shadow-sm': isActive,
    'text-slate-600 hover:bg-slate-100': !isActive,
  });

const Navbar = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-semibold text-primary">
          <span>🛒</span>
          <span>{t('appName')}</span>
        </Link>
        <nav className="flex flex-1 items-center justify-center gap-2">
          <NavLink to="/" className={linkClasses} end>
            {t('home')}
          </NavLink>
          <NavLink to="/calculator" className={linkClasses}>
            {t('calculator')}
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/saved" className={linkClasses}>
              {t('savedList')}
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-slate-600 md:inline">{user?.name}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-transparent bg-slate-800 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-900"
              >
                {t('logout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/login" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary">
                {t('login')}
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary/90"
              >
                {t('register')}
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
