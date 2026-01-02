import { useNavigate } from 'react-router-dom';
import { useOrders, STAGES } from '../../contexts/OrderContext';
import StageCard from '../../components/ui/StageCard';
import {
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
    Truck,
    TrendingUp,
    Clock,
    CheckCheck
} from 'lucide-react';

const Dashboard = () => {
    const { getStageStats, getAllOrders } = useOrders();
    const navigate = useNavigate();
    const stats = getStageStats();
    const allOrders = getAllOrders();

    // Calculate summary stats
    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter(o => o.status === 'pending').length;
    const completedOrders = allOrders.filter(o => o.status === 'completed').length;
    const closedOrders = allOrders.filter(o => o.status === 'closed').length;

    // Stage icon mapping
    const stageIcons = {
        lead: Users,
        requirement: FileText,
        sample: Package,
        quotation: FileText,
        negotiation: MessageSquare,
        finalDecision: CheckCircle,
        orderPlace: ShoppingCart,
        searchPhotographers: Camera,
        payment: CreditCard,
        uploadImage: Image,
        editing: Palette,
        qualityCheck: Shield,
        finalDelivery: Truck
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Overview of your order workflow pipeline</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-br from-sky-400 to-sky-500 rounded-xl p-5 text-white shadow-lg shadow-sky-500/20">
                    <div className="flex items-center gap-3 mb-3">
                        <TrendingUp size={24} className="text-white/80" />
                        <span className="text-sm font-medium text-white/80">Total Orders</span>
                    </div>
                    <p className="text-3xl font-bold">{totalOrders}</p>
                </div>

                <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl p-5 text-white shadow-lg shadow-amber-500/20">
                    <div className="flex items-center gap-3 mb-3">
                        <Clock size={24} className="text-white/80" />
                        <span className="text-sm font-medium text-white/80">In Progress</span>
                    </div>
                    <p className="text-3xl font-bold">{pendingOrders}</p>
                </div>

                <div className="bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-xl p-5 text-white shadow-lg shadow-emerald-500/20">
                    <div className="flex items-center gap-3 mb-3">
                        <CheckCheck size={24} className="text-white/80" />
                        <span className="text-sm font-medium text-white/80">Completed</span>
                    </div>
                    <p className="text-3xl font-bold">{completedOrders}</p>
                </div>

                <div className="bg-gradient-to-br from-red-400 to-red-500 rounded-xl p-5 text-white shadow-lg shadow-red-500/20">
                    <div className="flex items-center gap-3 mb-3">
                        <CheckCircle size={24} className="text-white/80" />
                        <span className="text-sm font-medium text-white/80">Closed/Lost</span>
                    </div>
                    <p className="text-3xl font-bold">{closedOrders}</p>
                </div>
            </div>

            {/* Pipeline Visualization */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Stages</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {STAGES.map((stage) => (
                        <StageCard
                            key={stage.key}
                            title={stage.name}
                            pendingCount={stats[stage.key]?.pending || 0}
                            historyCount={stats[stage.key]?.history || 0}
                            icon={stageIcons[stage.key]}
                            onClick={() => navigate(stage.path)}
                        />
                    ))}
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-sky-100">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
                </div>
                <div className="divide-y divide-sky-50">
                    {allOrders.length === 0 ? (
                        <div className="px-5 py-12 text-center text-gray-500">
                            <Users size={48} className="mx-auto mb-3 text-sky-200" />
                            <p>No orders yet. Start by creating a new Lead!</p>
                            <button
                                onClick={() => navigate('/admin/lead')}
                                className="mt-4 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors text-sm font-medium"
                            >
                                Create Lead
                            </button>
                        </div>
                    ) : (
                        allOrders.slice(-5).reverse().map((order) => {
                            const currentStage = STAGES.find(s => s.key === order.currentStage);
                            return (
                                <div key={order.id} className="px-5 py-4 flex items-center justify-between hover:bg-sky-50/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                                            <Users size={18} className="text-sky-500" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{order.stageData?.lead?.clientName || order.id}</p>
                                            <p className="text-sm text-gray-500">{order.id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                order.status === 'closed' ? 'bg-red-100 text-red-700' :
                                                    'bg-sky-100 text-sky-700'
                                            }`}>
                                            {currentStage?.name || order.currentStage}
                                        </span>
                                        <span className="text-xs text-gray-400">
                                            {new Date(order.updatedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
