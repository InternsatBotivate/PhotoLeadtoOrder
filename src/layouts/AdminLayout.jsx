import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Settings,
  User,
  Users,
  FileText,
  Package,
  MessageSquare,
  CheckCircle,
  ShoppingCart,
  Camera,
  CreditCard,
  Image,
  Palette,
  Shield,
  Truck
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const navigate = useNavigate();

  // Navigation items for all stages
  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, access: 'Dashboard' },
    { name: 'Lead', path: '/admin/lead', icon: Users, access: 'Lead' },
    { name: 'Requirement', path: '/admin/requirement', icon: FileText, access: 'Requirement' },
    { name: 'Sample', path: '/admin/sample', icon: Package, access: 'Sample' },
    { name: 'Quotation', path: '/admin/quotation', icon: FileText, access: 'Quotation' },
    { name: 'Negotiation', path: '/admin/negotiation', icon: MessageSquare, access: 'Negotiation' },
    { name: 'Final Decision', path: '/admin/final-decision', icon: CheckCircle, access: 'FinalDecision' },
    { name: 'Order Place', path: '/admin/order-place', icon: ShoppingCart, access: 'OrderPlace' },
    { name: 'Photographers', path: '/admin/search-photographers', icon: Camera, access: 'SearchPhotographers' },
    { name: 'Payment', path: '/admin/payment', icon: CreditCard, access: 'Payment' },
    { name: 'Upload Image', path: '/admin/upload-image', icon: Image, access: 'UploadImage' },
    { name: 'Editing', path: '/admin/editing', icon: Palette, access: 'Editing' },
    { name: 'Quality Check', path: '/admin/quality-check', icon: Shield, access: 'QualityCheck' },
    { name: 'Final Delivery', path: '/admin/final-delivery', icon: Truck, access: 'FinalDelivery' }
  ];

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => { if (sidebarOpen) setSidebarOpen(false); };
  const isActive = (path) => location.pathname === path;
  const hasAccess = (accessKey) => {
    if (!user) return false;
    return user.pageAccess?.includes(accessKey) || false;
  };

  const getPageTitle = () => {
    const currentNav = navItems.find(item => isActive(item.path));
    return currentNav?.name || 'Lead To Order';
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <header className="border-b border-sky-100 fixed top-0 left-0 right-0 z-30 h-16 shadow-sm bg-white">
        <div className="px-3 sm:px-4 lg:px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-2 -ml-2 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-sky-400 to-sky-600 rounded-lg flex items-center justify-center">
                <Truck size={18} className="text-white" />
              </div>
              <span className="text-xl sm:text-2xl font-bold text-sky-600">
                {getPageTitle()}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            {user && (
              <div className="flex items-center gap-2 text-sky-600 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-100 shadow-sm">
                <User size={18} className="text-sky-500" />
                <span className="text-sm font-semibold hidden sm:inline-block">{user.name}</span>
                <span className="text-xs px-2 py-0.5 bg-sky-500 text-white rounded-full">{user.role}</span>
              </div>
            )}
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full px-3 py-1.5 transition-all border border-transparent hover:border-red-100"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline-block text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 pt-16 overflow-hidden relative">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/30 z-30 lg:hidden backdrop-blur-sm"
            onClick={closeSidebar}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed lg:fixed top-0 lg:top-16 bottom-0 left-0 z-50
            bg-white border-r border-sky-100
            transition-all duration-300 ease-in-out shadow-xl lg:shadow-none overflow-hidden
            lg:translate-x-0
            ${sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}
            ${isSidebarHovered ? 'lg:w-56 lg:shadow-xl' : 'lg:w-16'}
            w-64
          `}
          onMouseEnter={() => setIsSidebarHovered(true)}
          onMouseLeave={() => setIsSidebarHovered(false)}
        >
          {/* Mobile Sidebar Header */}
          <div className="lg:hidden h-16 flex items-center justify-between px-4 border-b border-sky-100 bg-gradient-to-r from-sky-500 to-sky-600">
            <div className="flex items-center gap-2">
              <Truck size={24} className="text-white" />
              <span className="text-lg font-bold text-white">Lead To Order</span>
            </div>
            <button onClick={closeSidebar} className="p-2 -mr-2 text-white/80 hover:text-white rounded-full hover:bg-white/10">
              <X size={20} />
            </button>
          </div>

          <div className="h-full overflow-y-auto pb-20 pt-4 overflow-x-hidden" style={{ scrollbarWidth: 'none' }}>
            <nav className="px-2 space-y-1">
              {navItems.map((item) => {
                if (!hasAccess(item.access)) return null;
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeSidebar}
                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium whitespace-nowrap overflow-hidden
                      ${active
                        ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20'
                        : 'text-gray-600 hover:bg-sky-50 hover:text-sky-600'
                      }`}
                  >
                    <Icon
                      size={20}
                      className={`shrink-0 ${active ? 'text-white' : 'text-gray-400 group-hover:text-sky-500'}`}
                    />
                    <span className={`transition-all duration-300 lg:opacity-0 lg:-translate-x-4 lg:hidden ${isSidebarHovered ? '!opacity-100 !translate-x-0 !block' : ''} ${sidebarOpen ? 'block opacity-100 translate-x-0' : ''}`}>
                      {item.name}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 min-w-0 bg-gray-50 relative z-0 transition-all duration-300 overflow-hidden ${isSidebarHovered ? 'lg:ml-56' : 'lg:ml-16'}`}>
          <div className="bg-gray-50 h-full overflow-hidden">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;