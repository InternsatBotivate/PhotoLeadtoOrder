import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { Plus, X } from 'lucide-react';

const Lead = () => {
    const { orders, createOrder, moveToNextStage } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', number: '', email: '', remarks: '' });

    const pendingLeads = orders.filter(o => o.currentStage === 'lead' && o.status === 'pending');
    const historyLeads = orders.filter(o => {
        const stages = ['lead', 'requirement', 'sample', 'quotation', 'negotiation', 'finalDecision', 'orderPlace', 'searchPhotographers', 'payment', 'uploadImage', 'editing', 'qualityCheck', 'finalDelivery'];
        const currentIdx = stages.indexOf(o.currentStage);
        return currentIdx > 0 || o.status === 'completed' || o.status === 'closed';
    });

    const getNextLeadNo = () => {
        const allLeadNos = orders.map(o => o.stageData?.lead?.leadNo).filter(Boolean);
        const maxNum = allLeadNos.reduce((max, ln) => {
            const num = parseInt(ln.replace('LN-', '')) || 0;
            return num > max ? num : max;
        }, 0);
        return `LN-${String(maxNum + 1).padStart(3, '0')}`;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const leadNo = getNextLeadNo();
        createOrder({ leadNo, ...formData });
        setFormData({ name: '', number: '', email: '', remarks: '' });
        setShowForm(false);
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Lead</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage your potential clients</p>
                </div>
                <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 bg-sky-500 text-white rounded-xl hover:bg-sky-600 transition-colors font-medium shadow-lg shadow-sky-500/20">
                    <Plus size={20} /> Add New Lead
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-4">
                <button onClick={() => setActiveTab('pending')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'pending' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    Pending ({pendingLeads.length})
                </button>
                <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'history' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    History ({historyLeads.length})
                </button>
            </div>

            {/* Pending Tab */}
            {activeTab === 'pending' && (
                <div className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-sky-50 border-b border-sky-100">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Lead No</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Number</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Remarks</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sky-50">
                                {pendingLeads.length === 0 ? (
                                    <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No pending leads</td></tr>
                                ) : pendingLeads.slice(0, 20).map((order) => (
                                    <tr key={order.id} className="hover:bg-sky-50/50">
                                        <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.number}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.email}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{order.stageData?.lead?.remarks}</td>
                                        <td className="px-4 py-3">
                                            <button onClick={() => moveToNextStage(order.id, {})} className="px-3 py-1.5 bg-sky-500 text-white text-xs rounded-lg hover:bg-sky-600 transition-colors font-medium">
                                                → Requirement
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Lead No</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Number</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Remarks</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {historyLeads.length === 0 ? (
                                    <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No history</td></tr>
                                ) : historyLeads.slice(0, 20).map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50/50">
                                        <td className="px-4 py-3 text-sm font-medium text-gray-600">{order.stageData?.lead?.leadNo}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.number}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.email}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{order.stageData?.lead?.remarks}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 text-xs rounded-full font-medium ${order.status === 'completed' ? 'bg-green-100 text-green-700' : order.status === 'closed' ? 'bg-red-100 text-red-700' : 'bg-sky-100 text-sky-700'}`}>
                                                {order.status === 'completed' ? 'Completed' : order.status === 'closed' ? 'Closed' : order.currentStage}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add Lead Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Add New Lead</h2>
                            <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500" placeholder="Enter name" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Number *</label>
                                <input type="tel" required value={formData.number} onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500" placeholder="Enter phone number" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500" placeholder="Enter email" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                                <textarea value={formData.remarks} onChange={(e) => setFormData({ ...formData, remarks: e.target.value })} rows={3}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500" placeholder="Enter remarks" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-xl hover:bg-sky-600 transition-colors font-medium">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Lead;
