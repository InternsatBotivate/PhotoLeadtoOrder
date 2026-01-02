import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { X } from 'lucide-react';

const Payment = () => {
    const { orders, moveToNextStage, updateStageData } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [formData, setFormData] = useState({ paymentAmount: '', paymentMode: '', paymentDate: '', transactionId: '' });

    const pendingOrders = orders.filter(o => o.currentStage === 'payment' && o.status === 'pending');
    const historyOrders = orders.filter(o => {
        const stages = ['lead', 'requirement', 'sample', 'quotation', 'negotiation', 'finalDecision', 'orderPlace', 'searchPhotographers', 'payment', 'uploadImage', 'editing', 'qualityCheck', 'finalDelivery'];
        return (stages.indexOf(o.currentStage) > 8 || o.status === 'completed') && o.stageData?.payment;
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedOrder) {
            updateStageData(selectedOrder.id, 'payment', formData);
            moveToNextStage(selectedOrder.id, formData);
            setSelectedOrder(null);
            setFormData({ paymentAmount: '', paymentMode: '', paymentDate: '', transactionId: '' });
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
                <h1 className="text-2xl font-bold text-gray-900">Payment</h1>
                <p className="text-gray-500 text-sm mt-1">Track payment details</p>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount Due (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {pendingOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No pending items</td></tr>
                            ) : pendingOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-sky-50/50">
                                    <td className="px-4 py-3"><button onClick={() => setSelectedOrder(order)} className="px-3 py-1.5 bg-sky-500 text-white text-xs rounded-lg font-medium">Add Payment</button></td>
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.negotiation?.negotiatedAmount}</td>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Paid (₹)</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Mode</th>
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
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.payment?.paymentAmount}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.payment?.paymentMode}</td>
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
                            <h2 className="text-xl font-bold text-gray-900">Add Payment</h2>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="bg-green-50 rounded-xl p-4 mb-4">
                            <p className="text-sm text-gray-600">Lead: <span className="font-medium">{selectedOrder.stageData?.lead?.leadNo} - {selectedOrder.stageData?.lead?.name}</span></p>
                            <p className="text-sm text-gray-600 mt-1">Requirements: <span className="font-medium">{getRequirements(selectedOrder)}</span></p>
                            <p className="text-lg font-bold text-green-600 mt-2">Amount Due: ₹{selectedOrder.stageData?.negotiation?.negotiatedAmount}</p>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Payment Amount (₹) *</label><input type="number" required value={formData.paymentAmount} onChange={(e) => setFormData({ ...formData, paymentAmount: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode *</label><select required value={formData.paymentMode} onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl"><option value="">Select</option><option value="Cash">Cash</option><option value="UPI">UPI</option><option value="Bank Transfer">Bank Transfer</option><option value="Card">Card</option></select></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Payment Date *</label><input type="date" required value={formData.paymentDate} onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Transaction ID</label><input type="text" value={formData.transactionId} onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div className="flex gap-3 pt-4"><button type="button" onClick={() => setSelectedOrder(null)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl font-medium">Cancel</button><button type="submit" className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-xl font-medium">Save</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payment;
