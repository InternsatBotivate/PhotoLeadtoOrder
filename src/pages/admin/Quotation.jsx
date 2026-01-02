import { useState } from 'react';
import { useOrders } from '../../contexts/OrderContext';
import { X, FileText, Download, Eye } from 'lucide-react';

const Quotation = () => {
    const { orders, moveToNextStage, updateStageData } = useOrders();
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showPreview, setShowPreview] = useState(false);
    const [previewOrder, setPreviewOrder] = useState(null);
    const [formData, setFormData] = useState({
        quotationAmount: '',
        validTill: '',
        terms: '',
        gstPercent: '18',
        discount: '0',
        description: ''
    });

    const pendingOrders = orders.filter(o => o.currentStage === 'quotation' && o.status === 'pending');
    const historyOrders = orders.filter(o => {
        const stages = ['lead', 'requirement', 'sample', 'quotation', 'negotiation', 'finalDecision', 'orderPlace', 'searchPhotographers', 'payment', 'uploadImage', 'editing', 'qualityCheck', 'finalDelivery'];
        return (stages.indexOf(o.currentStage) > 3 || o.status === 'completed' || o.status === 'closed') && o.stageData?.quotation;
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedOrder) {
            const baseAmount = parseFloat(formData.quotationAmount) || 0;
            const gst = (baseAmount * parseFloat(formData.gstPercent || 0)) / 100;
            const discountAmt = (baseAmount * parseFloat(formData.discount || 0)) / 100;
            const totalAmount = baseAmount + gst - discountAmt;

            const quotationData = {
                ...formData,
                quotationNo: `QT-${Date.now().toString().slice(-6)}`,
                quotationDate: new Date().toISOString().split('T')[0],
                baseAmount: baseAmount.toFixed(2),
                gstAmount: gst.toFixed(2),
                discountAmount: discountAmt.toFixed(2),
                totalAmount: totalAmount.toFixed(2),
                quotationAmount: totalAmount.toFixed(2)
            };

            updateStageData(selectedOrder.id, 'quotation', quotationData);
            moveToNextStage(selectedOrder.id, quotationData);
            setSelectedOrder(null);
            setFormData({ quotationAmount: '', validTill: '', terms: '', gstPercent: '18', discount: '0', description: '' });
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
                    .toolbar-btn.secondary:hover { background: #334155; }
                    .page { background: white; max-width: 800px; margin: 24px auto; padding: 48px; box-shadow: 0 4px 24px rgba(0,0,0,0.1); border-radius: 8px; }
                    .header { text-align: center; border-bottom: 3px solid #0ea5e9; padding-bottom: 24px; margin-bottom: 32px; }
                    .logo { font-size: 32px; font-weight: bold; color: #0ea5e9; }
                    .company-name { font-size: 14px; color: #666; margin-top: 8px; }
                    .company-contact { font-size: 12px; color: #666; margin-top: 8px; }
                    .quotation-badge { display: inline-block; background: linear-gradient(135deg, #0ea5e9, #3b82f6); color: white; padding: 8px 32px; border-radius: 24px; font-size: 20px; font-weight: bold; margin: 20px 0; letter-spacing: 2px; }
                    .meta-info { display: flex; justify-content: space-between; margin-bottom: 32px; gap: 16px; }
                    .meta-box { background: linear-gradient(135deg, #f8fafc, #f1f5f9); padding: 20px; border-radius: 12px; flex: 1; border: 1px solid #e2e8f0; }
                    .meta-label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; font-weight: 600; }
                    .meta-value { font-size: 14px; font-weight: 500; margin-top: 4px; }
                    .meta-value.highlight { font-size: 20px; color: #0ea5e9; font-weight: 700; }
                    .section-title { font-size: 14px; font-weight: 700; margin: 28px 0 16px; color: #1e293b; text-transform: uppercase; letter-spacing: 1px; padding-bottom: 8px; border-bottom: 2px solid #e2e8f0; }
                    .requirements-list { background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
                    .req-item { padding: 10px 0; border-bottom: 1px dashed #e2e8f0; display: flex; align-items: center; }
                    .req-item:last-child { border-bottom: none; }
                    .req-num { background: #0ea5e9; color: white; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; margin-right: 12px; }
                    .pricing-table { width: 100%; margin-top: 16px; border-collapse: collapse; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
                    .pricing-table th, .pricing-table td { padding: 14px 16px; text-align: left; }
                    .pricing-table th { background: #f1f5f9; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; }
                    .pricing-table td { border-bottom: 1px solid #e2e8f0; }
                    .pricing-table tr:last-child td { border-bottom: none; }
                    .pricing-table .total-row { background: linear-gradient(135deg, #0ea5e9, #3b82f6); }
                    .pricing-table .total-row td { color: white; font-weight: 700; font-size: 16px; border: none; }
                    .terms-section { background: linear-gradient(135deg, #fefce8, #fef9c3); padding: 20px; border-radius: 12px; margin-top: 28px; border-left: 4px solid #eab308; }
                    .terms-title { font-weight: 700; color: #92400e; font-size: 13px; text-transform: uppercase; margin-bottom: 8px; }
                    .validity { text-align: center; margin-top: 32px; padding: 16px; background: linear-gradient(135deg, #f0fdf4, #dcfce7); border-radius: 12px; border: 1px solid #22c55e; }
                    .validity-text { color: #166534; font-weight: 600; }
                    .signature { margin-top: 48px; display: flex; justify-content: space-between; }
                    .sign-box { text-align: center; width: 200px; }
                    .sign-line { border-top: 2px solid #1e293b; margin-top: 60px; padding-top: 12px; font-size: 12px; color: #475569; }
                    .footer { text-align: center; margin-top: 48px; padding-top: 24px; border-top: 2px solid #e2e8f0; color: #64748b; font-size: 12px; }
                    @media print { 
                        body { background: white; padding: 0; }
                        .toolbar { display: none; }
                        .page { margin: 0; box-shadow: none; border-radius: 0; }
                    }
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
                        <div class="company-name">Professional Photography Services</div>
                        <div class="company-contact">123 Creative Street, Mumbai - 400001 | +91 98765 43210 | info@photographers.com</div>
                        <div class="quotation-badge">QUOTATION</div>
                    </div>

                    <div class="meta-info">
                        <div class="meta-box">
                            <div class="meta-label">Quotation To</div>
                            <div class="meta-value highlight">${lead?.name || ''}</div>
                            <div class="meta-value">Lead: ${lead?.leadNo || ''}</div>
                            <div class="meta-value">📞 ${lead?.number || ''}</div>
                            <div class="meta-value">✉️ ${lead?.email || ''}</div>
                        </div>
                        <div class="meta-box">
                            <div class="meta-label">Quotation Details</div>
                            <div class="meta-value highlight">${qt?.quotationNo || 'N/A'}</div>
                            <div class="meta-value">📅 Date: ${qt?.quotationDate || ''}</div>
                            <div class="meta-value">⏳ Valid Till: ${qt?.validTill || ''}</div>
                        </div>
                    </div>

                    <div class="section-title">Services Required</div>
                    <div class="requirements-list">
                        ${reqs.map((r, i) => `<div class="req-item"><span class="req-num">${i + 1}</span>${r}</div>`).join('')}
                        ${order.stageData?.requirement?.notes ? `<div style="margin-top: 12px; font-style: italic; color: #666; padding-left: 36px;">📝 ${order.stageData.requirement.notes}</div>` : ''}
                    </div>

                    ${qt?.description ? `
                        <div class="section-title">Service Description</div>
                        <p style="color: #475569; line-height: 1.8; padding: 12px 0;">${qt.description}</p>
                    ` : ''}

                    <div class="section-title">Pricing Details</div>
                    <table class="pricing-table">
                        <tr><th>Description</th><th style="text-align: right;">Amount (₹)</th></tr>
                        <tr><td>Base Amount</td><td style="text-align: right;">₹ ${Number(qt?.baseAmount || qt?.quotationAmount || 0).toLocaleString('en-IN')}</td></tr>
                        <tr><td>GST (${qt?.gstPercent || 0}%)</td><td style="text-align: right;">₹ ${Number(qt?.gstAmount || 0).toLocaleString('en-IN')}</td></tr>
                        ${parseFloat(qt?.discountAmount) > 0 ? `<tr><td>Discount (${qt?.discount || 0}%)</td><td style="text-align: right; color: #22c55e;">- ₹ ${Number(qt?.discountAmount || 0).toLocaleString('en-IN')}</td></tr>` : ''}
                        <tr class="total-row"><td>Total Amount</td><td style="text-align: right;">₹ ${Number(qt?.totalAmount || qt?.quotationAmount || 0).toLocaleString('en-IN')}</td></tr>
                    </table>

                    ${qt?.terms ? `
                        <div class="terms-section">
                            <div class="terms-title">📋 Terms & Conditions</div>
                            <p style="color: #78350f; line-height: 1.6;">${qt.terms}</p>
                        </div>
                    ` : ''}

                    <div class="validity">
                        <span class="validity-text">⏰ This quotation is valid until: <strong>${qt?.validTill || 'N/A'}</strong></span>
                    </div>

                    <div class="signature">
                        <div class="sign-box">
                            <div class="sign-line">Customer Signature</div>
                        </div>
                        <div class="sign-box">
                            <div class="sign-line">Authorized Signature</div>
                        </div>
                    </div>

                    <div class="footer">
                        <p>Thank you for choosing Photographers Studio! 🙏</p>
                        <p style="margin-top: 8px;">This is a computer-generated quotation. © 2024 Photographers Studio. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const pdfWindow = window.open('', '_blank');
        pdfWindow.document.write(printContent);
        pdfWindow.document.close();
    };

    const viewQuotation = (order) => {
        setPreviewOrder(order);
        setShowPreview(true);
    };

    return (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Quotation</h1>
                <p className="text-gray-500 text-sm mt-1">Create and manage quotations</p>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Sample Type</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {pendingOrders.length === 0 ? (
                                <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No pending items</td></tr>
                            ) : pendingOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-sky-50/50">
                                    <td className="px-4 py-3"><button onClick={() => setSelectedOrder(order)} className="px-3 py-1.5 bg-sky-500 text-white text-xs rounded-lg font-medium">Create Quote</button></td>
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{getRequirements(order)}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.sample?.sampleType || '-'}</td>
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
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Quotation</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Lead No</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount (₹)</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Valid Till</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {historyOrders.length === 0 ? (
                                <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No history</td></tr>
                            ) : historyOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50/50">
                                    <td className="px-4 py-3 text-sm font-medium text-sky-600">{order.stageData?.quotation?.quotationNo || '-'}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.lead?.leadNo}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900">{order.stageData?.lead?.name}</td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-medium">₹{order.stageData?.quotation?.totalAmount || order.stageData?.quotation?.quotationAmount}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">{order.stageData?.quotation?.validTill}</td>
                                    <td className="px-4 py-3 flex gap-2">
                                        <button onClick={() => viewQuotation(order)} className="p-1.5 bg-sky-100 text-sky-600 rounded-lg hover:bg-sky-200" title="View"><Eye size={16} /></button>
                                        <button onClick={() => viewQuotationPDF(order)} className="p-1.5 bg-green-100 text-green-600 rounded-lg hover:bg-green-200" title="View PDF"><Eye size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create Quotation Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 pt-10 overflow-y-auto">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b bg-white sticky top-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
                                    <FileText className="text-sky-600" size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Create Quotation</h2>
                                    <p className="text-sm text-gray-500">{selectedOrder.stageData?.lead?.leadNo} - {selectedOrder.stageData?.lead?.name}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>

                        <div className="overflow-y-auto flex-1 p-4">
                            {/* Client Info */}
                            <div className="bg-gradient-to-r from-sky-50 to-blue-50 rounded-xl p-3 mb-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Client</p>
                                        <p className="font-semibold text-gray-900 text-sm">{selectedOrder.stageData?.lead?.name}</p>
                                        <p className="text-xs text-gray-600">{selectedOrder.stageData?.lead?.number}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Requirements</p>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {getFullRequirements(selectedOrder).slice(0, 3).map((r, i) => (
                                                <span key={i} className="px-2 py-0.5 bg-sky-100 text-sky-700 text-xs rounded-full">{r}</span>
                                            ))}
                                            {getFullRequirements(selectedOrder).length > 3 && <span className="text-xs text-gray-500">+{getFullRequirements(selectedOrder).length - 3} more</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Base Amount (₹) *</label>
                                        <input type="number" required value={formData.quotationAmount} onChange={(e) => setFormData({ ...formData, quotationAmount: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm" placeholder="50000" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Valid Till *</label>
                                        <input type="date" required value={formData.validTill} onChange={(e) => setFormData({ ...formData, validTill: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">GST (%)</label>
                                        <select value={formData.gstPercent} onChange={(e) => setFormData({ ...formData, gstPercent: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
                                            <option value="0">No GST</option>
                                            <option value="5">5%</option>
                                            <option value="12">12%</option>
                                            <option value="18">18%</option>
                                            <option value="28">28%</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                                        <input type="number" min="0" max="100" value={formData.discount} onChange={(e) => setFormData({ ...formData, discount: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="0" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Description</label>
                                    <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="Detailed description of services..." />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Terms & Conditions</label>
                                    <textarea value={formData.terms} onChange={(e) => setFormData({ ...formData, terms: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="e.g., 50% advance payment required" />
                                </div>

                                {/* Price Preview */}
                                {formData.quotationAmount && (
                                    <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                                        <p className="text-sm font-medium text-gray-700 mb-2">Price Summary</p>
                                        <div className="space-y-1 text-sm">
                                            <div className="flex justify-between"><span>Base:</span><span>₹ {parseFloat(formData.quotationAmount || 0).toFixed(2)}</span></div>
                                            <div className="flex justify-between"><span>GST ({formData.gstPercent}%):</span><span>₹ {((parseFloat(formData.quotationAmount || 0) * parseFloat(formData.gstPercent || 0)) / 100).toFixed(2)}</span></div>
                                            {parseFloat(formData.discount) > 0 && <div className="flex justify-between text-green-600"><span>Discount:</span><span>- ₹ {((parseFloat(formData.quotationAmount || 0) * parseFloat(formData.discount || 0)) / 100).toFixed(2)}</span></div>}
                                            <div className="flex justify-between font-bold text-base pt-2 border-t border-green-200"><span>Total:</span><span className="text-green-600">₹ {(parseFloat(formData.quotationAmount || 0) + (parseFloat(formData.quotationAmount || 0) * parseFloat(formData.gstPercent || 0) / 100) - (parseFloat(formData.quotationAmount || 0) * parseFloat(formData.discount || 0) / 100)).toFixed(2)}</span></div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setSelectedOrder(null)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl font-medium text-sm">Cancel</button>
                                    <button type="submit" className="flex-1 px-4 py-2.5 bg-sky-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 text-sm">
                                        <FileText size={16} /> Create Quotation
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* View Quotation Modal */}
            {showPreview && previewOrder && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl my-8 overflow-hidden">
                        <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm opacity-80">Quotation</p>
                                    <h2 className="text-2xl font-bold">{previewOrder.stageData?.quotation?.quotationNo}</h2>
                                </div>
                                <button onClick={() => setShowPreview(false)} className="p-2 hover:bg-white/20 rounded-lg"><X size={24} /></button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-2 gap-6 mb-6">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-500 uppercase mb-2">Client Details</p>
                                    <p className="font-semibold text-lg">{previewOrder.stageData?.lead?.name}</p>
                                    <p className="text-gray-600">{previewOrder.stageData?.lead?.number}</p>
                                    <p className="text-gray-600">{previewOrder.stageData?.lead?.email}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-500 uppercase mb-2">Quotation Info</p>
                                    <p className="text-gray-600">Date: {previewOrder.stageData?.quotation?.quotationDate}</p>
                                    <p className="text-gray-600">Valid Till: {previewOrder.stageData?.quotation?.validTill}</p>
                                </div>
                            </div>

                            <div className="mb-6">
                                <p className="text-xs text-gray-500 uppercase mb-2">Services</p>
                                <div className="flex flex-wrap gap-2">
                                    {getFullRequirements(previewOrder).map((r, i) => (
                                        <span key={i} className="px-3 py-1 bg-sky-100 text-sky-700 rounded-full text-sm">{r}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-green-50 rounded-xl p-4 mb-6">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Base Amount</span>
                                    <span>₹ {previewOrder.stageData?.quotation?.baseAmount || previewOrder.stageData?.quotation?.quotationAmount}</span>
                                </div>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-gray-600">GST ({previewOrder.stageData?.quotation?.gstPercent || 0}%)</span>
                                    <span>₹ {previewOrder.stageData?.quotation?.gstAmount || '0.00'}</span>
                                </div>
                                {parseFloat(previewOrder.stageData?.quotation?.discountAmount) > 0 && (
                                    <div className="flex justify-between items-center mt-2 text-green-600">
                                        <span>Discount</span>
                                        <span>- ₹ {previewOrder.stageData?.quotation?.discountAmount}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center mt-4 pt-4 border-t border-green-200">
                                    <span className="font-bold text-lg">Total Amount</span>
                                    <span className="font-bold text-2xl text-green-600">₹ {previewOrder.stageData?.quotation?.totalAmount || previewOrder.stageData?.quotation?.quotationAmount}</span>
                                </div>
                            </div>

                            {previewOrder.stageData?.quotation?.terms && (
                                <div className="bg-amber-50 rounded-xl p-4 mb-6 border-l-4 border-amber-400">
                                    <p className="text-xs text-gray-500 uppercase mb-1">Terms & Conditions</p>
                                    <p className="text-gray-700">{previewOrder.stageData?.quotation?.terms}</p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button onClick={() => setShowPreview(false)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl font-medium">Close</button>
                                <button onClick={() => { viewQuotationPDF(previewOrder); }} className="flex-1 px-4 py-3 bg-green-500 text-white rounded-xl font-medium flex items-center justify-center gap-2">
                                    <Download size={18} /> Download PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Quotation;
