import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { X, ThumbsUp, ThumbsDown } from 'lucide-react';

const FinalDecision = () => {
    const { orders, moveToNextStage, updateStageData, closeOrder } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [formData, setFormData] = useState({ decisionNotes: '' });

    const pendingOrders = orders.filter(o => o.currentStage === 'finalDecision' && o.status === 'pending');
    const historyOrders = orders.filter(o => {
        const stages = ['lead', 'requirement', 'sample', 'quotation', 'negotiation', 'finalDecision', 'orderPlace', 'searchPhotographers', 'payment', 'uploadImage', 'editing', 'qualityCheck', 'finalDelivery'];
        return (stages.indexOf(o.currentStage) > 5 || o.status === 'completed' || o.status === 'closed') && o.stageData?.finalDecision;
    });

    const handleDecision = (decision) => {
        if (selectedOrder) {
            const data = { decision, decisionDate: new Date().toISOString().split('T')[0], decisionNotes: formData.decisionNotes };
            updateStageData(selectedOrder.id, 'finalDecision', data);
            if (decision === 'Yes') {
                moveToNextStage(selectedOrder.id, data);
            } else {
                closeOrder(selectedOrder.id, formData.decisionNotes);
            }
            setSelectedOrder(null);
            setFormData({ decisionNotes: '' });
        }
    };

    const getRequirements = (order) => {
        const req = order.stageData?.requirement;
        if (!req) return '-';
        if (req.requirements && req.requirements.length > 0) {
            return req.requirements.slice(0, 2).join(', ') + (req.requirements.length > 2 ? '...' : '');
        }
        if (req.requirement) return req.requirement;
        return '-';
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Final Decision</h1>
                <p className="text-gray-500 text-sm mt-1">Approve or reject orders</p>
            </div>

            <div className="flex gap-2 mb-4">
                <button onClick={() => setActiveTab('pending')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'pending' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600'}`}>Pending ({pendingOrders.length})</button>
                <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'history' ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-600'}`}>History ({historyOrders.length})</button>
            </div>

            {activeTab === 'pending' && (
                <div className="bg-white rounded-xl border border-sky-100 shadow-sm overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-sky-50 border-b border-sky-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Lead No</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Requirements</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Final Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {pendingOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No pending items</td></tr>
                            ) : pendingOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-sky-50/50">
                                    <td className="px-4 py-3"><button onClick={() => setSelectedOrder(order)} className="px-3 py-1.5 bg-sky-500 text-white text-xs rounded-lg font-medium">Decide</button></td>
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.negotiation?.negotiatedAmount || order.stageData?.quotation?.quotationAmount}</td>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount (₹)</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Decision</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {historyOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No history</td></tr>
                            ) : historyOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50/50">
                                    <td className="px-4 py-3 text-sm font-medium text-gray-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">₹{order.stageData?.negotiation?.negotiatedAmount}</td>
                                    <td className="px-4 py-3"><span className={`px-2 py-1 text-xs rounded-full font-medium ${order.stageData?.finalDecision?.decision === 'Yes' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{order.stageData?.finalDecision?.decision}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedOrder && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">Final Decision</h2>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 mb-4">
                            <p className="text-sm text-gray-600">Lead: <span className="font-medium">{selectedOrder.stageData?.lead?.leadNo} - {selectedOrder.stageData?.lead?.name}</span></p>
                            <p className="text-sm text-gray-600 mt-1">Requirements: <span className="font-medium">{getRequirements(selectedOrder)}</span></p>
                            <p className="text-lg font-bold text-green-600 mt-2">₹{selectedOrder.stageData?.negotiation?.negotiatedAmount || selectedOrder.stageData?.quotation?.quotationAmount}</p>
                        </div>
                        <div className="space-y-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label><textarea value={formData.decisionNotes} onChange={(e) => setFormData({ ...formData, decisionNotes: e.target.value })} rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl" placeholder="Add notes (optional)" /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <button onClick={() => handleDecision('Yes')} className="flex items-center justify-center gap-2 px-4 py-4 bg-green-500 text-white rounded-xl font-medium"><ThumbsUp size={20} /> Yes</button>
                                <button onClick={() => handleDecision('No')} className="flex items-center justify-center gap-2 px-4 py-4 bg-red-500 text-white rounded-xl font-medium"><ThumbsDown size={20} /> No</button>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="w-full px-4 py-3 border border-gray-200 rounded-xl font-medium">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinalDecision;
