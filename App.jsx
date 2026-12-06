import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth'; import { Layout } from './ui';
import Auth from './pages/Auth'; import { Browse, Bookings, Wallet } from './pages/Customer'; import { Profile, Jobs } from './pages/Provider';
import { Dashboard, Providers, AdminBookings, Users, Categories } from './pages/Admin';
const HOME = { customer: '/browse', provider: '/jobs', admin: '/admin' };
function Guard({ role, children }) {
  const { user } = useAuth();
  if (user === undefined) return <p className="p-8 text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}
const Home = () => { const { user } = useAuth(); return user === undefined ? null : <Navigate to={user ? HOME[user.role] : '/login'} replace />; };
export default function App() {
  const g = (role, el) => <Guard role={role}>{el}</Guard>;
  return <Routes>
    <Route path="/login" element={<Auth mode="login" />} /><Route path="/register" element={<Auth mode="register" />} />
    <Route element={<Guard><Layout /></Guard>}>
      <Route path="/browse" element={g('customer', <Browse />)} /><Route path="/bookings" element={g('customer', <Bookings />)} />
      <Route path="/wallet" element={<Wallet />} />
      <Route path="/jobs" element={g('provider', <Bookings />)} /><Route path="/profile" element={g('provider', <Profile />)} />
      <Route path="/admin" element={g('admin', <Dashboard />)} /><Route path="/admin/providers" element={g('admin', <Providers />)} />
      <Route path="/admin/bookings" element={g('admin', <AdminBookings />)} /><Route path="/admin/users" element={g('admin', <Users />)} />
      <Route path="/admin/categories" element={g('admin', <Categories />)} />
    </Route>
    <Route path="*" element={<Home />} />
  </Routes>;
}
