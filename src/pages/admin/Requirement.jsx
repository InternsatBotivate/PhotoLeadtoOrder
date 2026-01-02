import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { X, Plus, Check } from 'lucide-react';

// Default requirement options
const DEFAULT_REQUIREMENTS = [
    'Wedding Photography',
    'Pre-Wedding Shoot',
    'Birthday Party',
    'Corporate Event',
    'Product Photography',
    'Portrait Session',
    'Video Coverage',
    'Drone Shots',
    'Album Design',
    'Photo Editing',
];

const Requirement = () => {
    const { orders, moveToNextStage, updateStageData, closeOrder } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedRequirements, setSelectedRequirements] = useState([]);
    const [customRequirements, setCustomRequirements] = useState([]);
    const [newRequirement, setNewRequirement] = useState('');
    const [additionalNotes, setAdditionalNotes] = useState('');
    const [declineDate, setDeclineDate] = useState('');
    const [isDecline, setIsDecline] = useState(false);

    const pendingOrders = orders.filter(o => o.currentStage === 'requirement' && o.status === 'pending');
    const historyOrders = orders.filter(o => {
        const stages = ['lead', 'requirement', 'sample', 'quotation', 'negotiation', 'finalDecision', 'orderPlace', 'searchPhotographers', 'payment', 'uploadImage', 'editing', 'qualityCheck', 'finalDelivery'];
        return (stages.indexOf(o.currentStage) > 1 || o.status === 'completed' || (o.status === 'closed' && o.stageData?.requirement));
    });

    const allRequirements = [...DEFAULT_REQUIREMENTS, ...customRequirements];

    const toggleRequirement = (req) => {
        setSelectedRequirements(prev =>
            prev.includes(req) ? prev.filter(r => r !== req) : [...prev, req]
        );
    };

    const addCustomRequirement = () => {
        if (newRequirement.trim() && !allRequirements.includes(newRequirement.trim())) {
            setCustomRequirements(prev => [...prev, newRequirement.trim()]);
            setSelectedRequirements(prev => [...prev, newRequirement.trim()]);
            setNewRequirement('');
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        if (selectedOrder && selectedRequirements.length > 0) {
            const data = {
                requirements: selectedRequirements,
                notes: additionalNotes,
                requirementText: selectedRequirements.join(', ')
            };
            updateStageData(selectedOrder.id, 'requirement', data);
            moveToNextStage(selectedOrder.id, data);
            closeModal();
        }
    };

    const handleDecline = (e) => {
        e.preventDefault();
        if (selectedOrder && declineDate) {
            updateStageData(selectedOrder.id, 'requirement', { declineDate, declined: true });
            closeOrder(selectedOrder.id, 'Declined at Requirement stage');
            closeModal();
        }
    };

    const openModal = (order, decline = false) => {
        setSelectedOrder(order);
        setIsDecline(decline);
        setSelectedRequirements(order.stageData?.requirement?.requirements || []);
        setAdditionalNotes(order.stageData?.requirement?.notes || '');
        setDeclineDate('');
    };

    const closeModal = () => {
        setSelectedOrder(null);
        setIsDecline(false);
        setSelectedRequirements([]);
        setAdditionalNotes('');
        setDeclineDate('');
        setNewRequirement('');
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Requirement</h1>
                <p className="text-gray-500 text-sm mt-1">Gather client requirements</p>
            </div>

            <div className="flex gap-2 mb-4">
                <button onClick={() => setActiveTab('pending')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'pending' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    Pending ({pendingOrders.length})
                </button>
                <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'history' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    History ({historyOrders.length})
                </button>
            </div>

            {activeTab === 'pending' && (
                <div className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-sky-50 border-b border-sky-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Lead No</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Number</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {pendingOrders.length === 0 ? (
                                <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No pending items</td></tr>
                            ) : pendingOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-sky-50/50">
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => openModal(order, false)} className="px-3 py-1.5 bg-sky-500 text-white text-xs rounded-lg hover:bg-sky-600 font-medium">Save</button>
                                            <button onClick={() => openModal(order, true)} className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 font-medium">Decline</button>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.number}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.email}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{order.stageData?.lead?.remarks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Lead No</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Requirements</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Notes</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {historyOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No history</td></tr>
                            ) : historyOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50/50">
                                    <td className="px-4 py-3 text-sm font-medium text-gray-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[250px]">
                                        <div className="flex flex-wrap gap-1">
                                            {order.stageData?.requirement?.requirements?.slice(0, 3).map((req, i) => (
                                                <span key={i} className="px-2 py-0.5 bg-sky-100 text-sky-700 text-xs rounded-full">{req}</span>
                                            ))}
                                            {order.stageData?.requirement?.requirements?.length > 3 && (
                                                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">+{order.stageData.requirement.requirements.length - 3} more</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{order.stageData?.requirement?.notes || '-'}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${order.status === 'completed' ? 'bg-green-100 text-green-700' : order.status === 'closed' ? 'bg-red-100 text-red-700' : 'bg-sky-100 text-sky-700'}`}>
                                            {order.status === 'closed' ? 'Declined' : order.currentStage}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">{isDecline ? 'Decline Lead' : 'Select Requirements'}</h2>
                            <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-4 mb-4">
                            <p className="text-sm text-gray-600">Lead: <span className="font-medium text-gray-900">{selectedOrder.stageData?.lead?.leadNo}</span></p>
                            <p className="text-sm text-gray-600">Name: <span className="font-medium text-gray-900">{selectedOrder.stageData?.lead?.name}</span></p>
                        </div>

                        {isDecline ? (
                            <form onSubmit={handleDecline} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Decline Date *</label>
                                    <input type="date" required value={declineDate} onChange={(e) => setDeclineDate(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500" />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={closeModal} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 font-medium">Cancel</button>
                                    <button type="submit" className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 font-medium">Decline</button>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleSave} className="space-y-4">
                                {/* Requirements Checklist */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Requirements *</label>
                                    <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-1">
                                        {allRequirements.map((req) => (
                                            <label key={req} onClick={() => toggleRequirement(req)}
                                                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${selectedRequirements.includes(req) ? 'bg-sky-50 border-sky-300' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                                                <div className={`w-5 h-5 rounded flex items-center justify-center ${selectedRequirements.includes(req) ? 'bg-sky-500' : 'border-2 border-gray-300'}`}>
                                                    {selectedRequirements.includes(req) && <Check size={14} className="text-white" />}
                                                </div>
                                                <span className="text-sm text-gray-700">{req}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Add New Requirement */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Add New Requirement</label>
                                    <div className="flex gap-2">
                                        <input type="text" value={newRequirement} onChange={(e) => setNewRequirement(e.target.value)}
                                            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                                            placeholder="Type new requirement..." onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomRequirement())} />
                                        <button type="button" onClick={addCustomRequirement} className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium">
                                            <Plus size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Selected Summary */}
                                {selectedRequirements.length > 0 && (
                                    <div className="bg-sky-50 rounded-xl p-3">
                                        <p className="text-sm font-medium text-sky-700 mb-2">Selected ({selectedRequirements.length}):</p>
                                        <div className="flex flex-wrap gap-1">
                                            {selectedRequirements.map((req) => (
                                                <span key={req} className="px-2 py-1 bg-sky-100 text-sky-700 text-xs rounded-full flex items-center gap-1">
                                                    {req}
                                                    <button type="button" onClick={() => toggleRequirement(req)} className="hover:text-sky-900">×</button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Additional Notes */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                                    <textarea value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} rows={2}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500" placeholder="Any additional details..." />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={closeModal} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 font-medium">Cancel</button>
                                    <button type="submit" disabled={selectedRequirements.length === 0}
                                        className={`flex-1 px-4 py-3 rounded-xl font-medium ${selectedRequirements.length > 0 ? 'bg-sky-500 text-white hover:bg-sky-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
                                        Save Requirements
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Requirement;
