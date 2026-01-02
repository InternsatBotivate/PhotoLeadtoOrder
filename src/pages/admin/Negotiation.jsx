import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { X, FileText, Download } from 'lucide-react';

const Negotiation = () => {
    const { orders, moveToNextStage, updateStageData } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showQuotation, setShowQuotation] = useState(null);
    const [formData, setFormData] = useState({ negotiatedAmount: '', discount: '', negotiationNotes: '' });

    const pendingOrders = orders.filter(o => o.currentStage === 'negotiation' && o.status === 'pending');
    const historyOrders = orders.filter(o => {
        const stages = ['lead', 'requirement', 'sample', 'quotation', 'negotiation', 'finalDecision', 'orderPlace', 'searchPhotographers', 'payment', 'uploadImage', 'editing', 'qualityCheck', 'finalDelivery'];
        return (stages.indexOf(o.currentStage) > 4 || o.status === 'completed' || o.status === 'closed') && o.stageData?.negotiation;
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedOrder) {
            updateStageData(selectedOrder.id, 'negotiation', formData);
            moveToNextStage(selectedOrder.id, formData);
            setSelectedOrder(null);
            setFormData({ negotiatedAmount: '', discount: '', negotiationNotes: '' });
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

    const getFullRequirements = (order) => {
        const req = order.stageData?.requirement;
        if (!req) return [];
        if (req.requirements && req.requirements.length > 0) return req.requirements;
        if (req.requirement) return [req.requirement];
        return [];
    };

    const viewQuotationPDF = (order) => {
        const qt = order.stageData?.quotation;
        const lead = order.stageData?.lead;
        const reqs = getFullRequirements(order);

        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Quotation - ${qt?.quotationNo || 'N/A'}</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 0; background: #f1f5f9; color: #333; }
                    .toolbar { background: #1e293b; color: white; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 100; }
                    .toolbar h1 { font-size: 16px; font-weight: 500; }
                    .toolbar-btn { background: #0ea5e9; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; margin-left: 8px; }
                    .toolbar-btn:hover { background: #0284c7; }
                    .toolbar-btn.secondary { background: #475569; }
                    .page { background: white; max-width: 800px; margin: 24px auto; padding: 48px; box-shadow: 0 4px 24px rgba(0,0,0,0.1); border-radius: 8px; }
                    .header { text-align: center; border-bottom: 3px solid #0ea5e9; padding-bottom: 24px; margin-bottom: 32px; }
                    .logo { font-size: 32px; font-weight: bold; color: #0ea5e9; }
                    .quotation-badge { display: inline-block; background: linear-gradient(135deg, #0ea5e9, #3b82f6); color: white; padding: 8px 32px; border-radius: 24px; font-size: 20px; font-weight: bold; margin: 20px 0; }
                    .meta-info { display: flex; justify-content: space-between; margin-bottom: 32px; gap: 16px; }
                    .meta-box { background: #f8fafc; padding: 20px; border-radius: 12px; flex: 1; border: 1px solid #e2e8f0; }
                    .meta-label { font-size: 11px; color: #64748b; text-transform: uppercase; margin-bottom: 8px; font-weight: 600; }
                    .meta-value { font-size: 14px; font-weight: 500; margin-top: 4px; }
                    .meta-value.highlight { font-size: 20px; color: #0ea5e9; font-weight: 700; }
                    .section-title { font-size: 14px; font-weight: 700; margin: 28px 0 16px; color: #1e293b; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
                    .requirements-list { background: #f8fafc; padding: 20px; border-radius: 12px; }
                    .req-item { padding: 10px 0; border-bottom: 1px dashed #e2e8f0; }
                    .pricing-table { width: 100%; margin-top: 16px; border-collapse: collapse; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
                    .pricing-table th, .pricing-table td { padding: 14px 16px; text-align: left; }
                    .pricing-table th { background: #f1f5f9; font-weight: 600; }
                    .pricing-table .total-row { background: linear-gradient(135deg, #0ea5e9, #3b82f6); }
                    .pricing-table .total-row td { color: white; font-weight: 700; font-size: 16px; }
                    .terms-section { background: #fefce8; padding: 20px; border-radius: 12px; margin-top: 28px; border-left: 4px solid #eab308; }
                    .validity { text-align: center; margin-top: 32px; padding: 16px; background: #f0fdf4; border-radius: 12px; border: 1px solid #22c55e; color: #166534; font-weight: 600; }
                    .footer { text-align: center; margin-top: 48px; padding-top: 24px; border-top: 2px solid #e2e8f0; color: #64748b; font-size: 12px; }
                    @media print { body { background: white; } .toolbar { display: none; } .page { margin: 0; box-shadow: none; } }
                </style>
            </head>
            <body>
                <div class="toolbar">
                    <h1>📄 ${qt?.quotationNo || 'Quotation'} - ${lead?.name || ''}</h1>
                    <div>
                        <button class="toolbar-btn secondary" onclick="window.close()">Close</button>
                        <button class="toolbar-btn" onclick="window.print()">🖨️ Print / Download PDF</button>
                    </div>
                </div>
                <div class="page">
                    <div class="header">
                        <div class="logo">📸 Photographers Studio</div>
                        <div style="font-size: 12px; color: #666; margin-top: 8px;">123 Creative Street, Mumbai | +91 98765 43210</div>
                        <div class="quotation-badge">QUOTATION</div>
                    </div>
                    <div class="meta-info">
                        <div class="meta-box">
                            <div class="meta-label">Client</div>
                            <div class="meta-value highlight">${lead?.name || ''}</div>
                            <div class="meta-value">Lead: ${lead?.leadNo || ''} | 📞 ${lead?.number || ''}</div>
                        </div>
                        <div class="meta-box">
                            <div class="meta-label">Quotation Details</div>
                            <div class="meta-value highlight">${qt?.quotationNo || 'N/A'}</div>
                            <div class="meta-value">📅 ${qt?.quotationDate || ''} | Valid: ${qt?.validTill || ''}</div>
                        </div>
                    </div>
                    <div class="section-title">Services Required</div>
                    <div class="requirements-list">${reqs.map((r, i) => `<div class="req-item">${i + 1}. ${r}</div>`).join('')}</div>
                    <div class="section-title">Pricing Details</div>
                    <table class="pricing-table">
                        <tr><th>Description</th><th style="text-align: right;">Amount (₹)</th></tr>
                        <tr><td>Base Amount</td><td style="text-align: right;">₹ ${Number(qt?.baseAmount || qt?.quotationAmount || 0).toLocaleString('en-IN')}</td></tr>
                        <tr><td>GST (${qt?.gstPercent || 0}%)</td><td style="text-align: right;">₹ ${Number(qt?.gstAmount || 0).toLocaleString('en-IN')}</td></tr>
                        ${parseFloat(qt?.discountAmount) > 0 ? `<tr><td>Discount</td><td style="text-align: right; color: #22c55e;">- ₹ ${Number(qt?.discountAmount || 0).toLocaleString('en-IN')}</td></tr>` : ''}
                        <tr class="total-row"><td>Total Amount</td><td style="text-align: right;">₹ ${Number(qt?.totalAmount || qt?.quotationAmount || 0).toLocaleString('en-IN')}</td></tr>
                    </table>
                    ${qt?.terms ? `<div class="terms-section"><strong>📋 Terms:</strong> ${qt.terms}</div>` : ''}
                    <div class="validity">⏰ Valid until: ${qt?.validTill || 'N/A'}</div>
                    <div class="footer">Thank you for choosing Photographers Studio! 🙏 | © 2024 All rights reserved.</div>
                </div>
            </body>
            </html>
        `;
        const pdfWindow = window.open('', '_blank');
        pdfWindow.document.write(printContent);
        pdfWindow.document.close();
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Negotiation</h1>
                <p className="text-gray-500 text-sm mt-1">Handle price negotiations</p>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Quotation</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Quoted (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {pendingOrders.length === 0 ? (
                                <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No pending items</td></tr>
                            ) : pendingOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-sky-50/50">
                                    <td className="px-4 py-3"><button onClick={() => setSelectedOrder(order)} className="px-3 py-1.5 bg-sky-500 text-white text-xs rounded-lg font-medium">Negotiate</button></td>
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => viewQuotationPDF(order)} className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-lg hover:bg-green-200" title="View Quotation PDF">
                                            <FileText size={14} /> PDF
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.quotation?.totalAmount || order.stageData?.quotation?.quotationAmount}</td>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Quotation</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Quoted (₹)</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Final (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {historyOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No history</td></tr>
                            ) : historyOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50/50">
                                    <td className="px-4 py-3 text-sm font-medium text-gray-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => viewQuotationPDF(order)} className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-lg hover:bg-green-200">
                                            <Download size={14} /> {order.stageData?.quotation?.quotationNo || 'PDF'}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600">₹{order.stageData?.quotation?.totalAmount || order.stageData?.quotation?.quotationAmount}</td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.negotiation?.negotiatedAmount}</td>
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
                            <h2 className="text-xl font-bold text-gray-900">Negotiation</h2>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <div className="bg-sky-50 rounded-xl p-4 mb-4">
                            <p className="text-sm text-gray-600">Lead: <span className="font-medium">{selectedOrder.stageData?.lead?.leadNo} - {selectedOrder.stageData?.lead?.name}</span></p>
                            <p className="text-sm text-gray-600 mt-1">Quotation: <span className="font-medium text-sky-600">{selectedOrder.stageData?.quotation?.quotationNo || 'N/A'}</span></p>
                            <div className="flex items-center justify-between mt-2">
                                <p className="text-lg font-bold text-sky-600">Quoted: ₹{selectedOrder.stageData?.quotation?.totalAmount || selectedOrder.stageData?.quotation?.quotationAmount}</p>
                                <button onClick={() => viewQuotationPDF(selectedOrder)} className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white text-xs rounded-lg"><Download size={14} /> View PDF</button>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Negotiated Amount (₹) *</label><input type="number" required value={formData.negotiatedAmount} onChange={(e) => setFormData({ ...formData, negotiatedAmount: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label><input type="number" value={formData.discount} onChange={(e) => setFormData({ ...formData, discount: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label><textarea value={formData.negotiationNotes} onChange={(e) => setFormData({ ...formData, negotiationNotes: e.target.value })} rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl" /></div>
                            <div className="flex gap-3 pt-4"><button type="button" onClick={() => setSelectedOrder(null)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl font-medium">Cancel</button><button type="submit" className="flex-1 px-4 py-3 bg-sky-500 text-white rounded-xl font-medium">Save</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Negotiation;
