import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const cards = [
  { title: 'My Devices', desc: 'Register and manage your devices', link: '/devices', icon: '📱' },
  { title: 'Secure Vault', desc: 'Encrypt and store files securely', link: '/vault', icon: '🔒' },
  { title: 'Security Alerts', desc: 'View security notifications', link: '/alerts', icon: '⚠️' },
  { title: 'Activity Log', desc: 'Track your security activity', link: '/activity', icon: '📋' },
];

const UserDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">User Dashboard</p>
            <h1 className="text-xl font-bold text-slate-950">Welcome, {user?.name}</h1>
          </div>
          <button
            onClick={logout}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.link}
              to={card.link}
              className="group rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <span className="text-3xl">{card.icon}</span>
              <h2 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-brand-600">
                {card.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

export default UserDashboard;
