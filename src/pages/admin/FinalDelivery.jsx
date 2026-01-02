import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { X, CheckCircle } from 'lucide-react';

const FinalDelivery = () => {
    const { orders, completeOrder, updateStageData } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [formData, setFormData] = useState({ deliveryDate: '', deliveryMode: '', finalPayment: '', customerFeedback: '' });

    const pendingOrders = orders.filter(o => o.currentStage === 'finalDelivery' && o.status === 'pending');
    const historyOrders = orders.filter(o => o.status === 'completed' && o.stageData?.finalDelivery);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedOrder) {
            updateStageData(selectedOrder.id, 'finalDelivery', formData);
            completeOrder(selectedOrder.id, formData);
            setSelectedOrder(null);
            setFormData({ deliveryDate: '', deliveryMode: '', finalPayment: '', customerFeedback: '' });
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

    const getBalance = (order) => {
        const total = parseFloat(order.stageData?.negotiation?.negotiatedAmount) || 0;
        const paid = parseFloat(order.stageData?.payment?.paymentAmount) || 0;
        return total - paid;
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Final Delivery & Payment</h1>
                <p className="text-gray-500 text-sm mt-1">Complete delivery and final payment</p>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Balance (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {pendingOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No pending items</td></tr>
                            ) : pendingOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-sky-50/50">
                                    <td className="px-4 py-3"><button onClick={() => setSelectedOrder(order)} className="px-3 py-1.5 bg-emerald-500 text-white text-xs rounded-lg font-medium">Complete</button></td>
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3 text-sm text-amber-600 font-medium">₹{getBalance(order)}</td>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Total (₹)</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Delivery</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {historyOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No completed orders</td></tr>
                            ) : historyOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50/50">
                                    <td className="px-4 py-3 text-sm font-medium text-gray-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.negotiation?.negotiatedAmount}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.finalDelivery?.deliveryDate}</td>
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
                            <h2 className="text-xl font-bold text-gray-900">Complete Order</h2>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="bg-emerald-50 rounded-xl p-4 mb-4">
                            <p className="text-sm text-gray-600">Lead: <span className="font-medium">{selectedOrder.stageData?.lead?.leadNo} - {selectedOrder.stageData?.lead?.name}</span></p>
                            <p className="text-sm text-gray-600 mt-1">Requirements: <span className="font-medium">{getRequirements(selectedOrder)}</span></p>
                            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                                <div><p className="text-xs text-gray-500">Total</p><p className="font-bold text-gray-700">₹{selectedOrder.stageData?.negotiation?.negotiatedAmount}</p></div>
                                <div><p className="text-xs text-gray-500">Paid</p><p className="font-bold text-green-600">₹{selectedOrder.stageData?.payment?.paymentAmount}</p></div>
                                <div><p className="text-xs text-gray-500">Balance</p><p className="font-bold text-amber-600">₹{getBalance(selectedOrder)}</p></div>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date *</label><input type="date" required value={formData.deliveryDate} onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Delivery Mode *</label><select required value={formData.deliveryMode} onChange={(e) => setFormData({ ...formData, deliveryMode: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl"><option value="">Select</option><option value="Drive Link">Drive Link</option><option value="USB">USB</option><option value="Email">Email</option></select></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Final Payment (₹)</label><input type="number" value={formData.finalPayment} onChange={(e) => setFormData({ ...formData, finalPayment: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" placeholder={`Balance: ₹${getBalance(selectedOrder)}`} /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Customer Feedback</label><textarea value={formData.customerFeedback} onChange={(e) => setFormData({ ...formData, customerFeedback: e.target.value })} rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div className="flex gap-3 pt-4"><button type="button" onClick={() => setSelectedOrder(null)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl font-medium">Cancel</button><button type="submit" className="flex-1 px-4 py-3 bg-emerald-500 text-white rounded-xl font-medium flex items-center justify-center gap-2"><CheckCircle size={18} /> Complete</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinalDelivery;
