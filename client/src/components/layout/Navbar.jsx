import { LogOut, Menu, PenLine, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export default function Navbar() {
  const { user, status, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <Link className="brand" to="/" onClick={() => setOpen(false)}>
        <span className="brand-mark">H</span>
        <span>Hashnode</span>
      </Link>
      <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav className={open ? 'nav-links open' : 'nav-links'}>
        <NavLink to="/" end onClick={() => setOpen(false)}>Feed</NavLink>
        <NavLink to="/tags" onClick={() => setOpen(false)}>Tags</NavLink>
        {status === 'authenticated' ? (
          <>
            <NavLink to="/dashboard" onClick={() => setOpen(false)}>Dashboard</NavLink>
            <Link className="write-button" to="/editor/new" onClick={() => setOpen(false)}>
              <PenLine size={16} /> Write
            </Link>
            <Link className="avatar-link" to="/settings" onClick={() => setOpen(false)} aria-label="Profile settings">
              {user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <UserRound size={19} />}
            </Link>
            <button className="icon-button" onClick={() => { logout(); setOpen(false); }} aria-label="Log out">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" onClick={() => setOpen(false)}>Log in</NavLink>
            <Link className="primary-button compact" to="/register" onClick={() => setOpen(false)}>Join now</Link>
          </>
        )}
      </nav>
    </header>
  );
}
