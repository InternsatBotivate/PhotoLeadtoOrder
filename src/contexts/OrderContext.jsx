import { createContext, useContext, useState, useEffect } from 'react';

const OrderContext = createContext(undefined);

const ORDER_STORAGE_KEY = 'order_to_lead_orders';

// Stage definitions
export const STAGES = [
    { key: 'lead', name: 'Lead', path: '/admin/lead' },
    { key: 'requirement', name: 'Requirement', path: '/admin/requirement' },
    { key: 'sample', name: 'Sample', path: '/admin/sample' },
    { key: 'quotation', name: 'Quotation', path: '/admin/quotation' },
    { key: 'negotiation', name: 'Negotiation', path: '/admin/negotiation' },
    { key: 'finalDecision', name: 'Final Decision', path: '/admin/final-decision' },
    { key: 'orderPlace', name: 'Order Place', path: '/admin/order-place' },
    { key: 'searchPhotographers', name: 'Search Photographers', path: '/admin/search-photographers' },
    { key: 'payment', name: 'Payment', path: '/admin/payment' },
    { key: 'uploadImage', name: 'Showing & Upload Image', path: '/admin/upload-image' },
    { key: 'editing', name: 'Editing', path: '/admin/editing' },
    { key: 'qualityCheck', name: 'Quality Check', path: '/admin/quality-check' },
    { key: 'finalDelivery', name: 'Final Delivery & Payment', path: '/admin/final-delivery' }
];

// Generate unique ID
const generateId = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `ORD-${timestamp}-${random}`.toUpperCase();
};

// Dummy data for all stages (with new requirements array format)
const DUMMY_ORDERS = [
    // Lead stage (3 pending)
    {
        id: 'ORD-001',
        currentStage: 'lead',
        status: 'pending',
        createdAt: '2024-12-30T10:00:00Z',
        updatedAt: '2024-12-30T10:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-001', name: 'Rahul Sharma', number: '9876543210', email: 'rahul@email.com', remarks: 'Wedding photography' }
        },
        history: []
    },
    {
        id: 'ORD-002',
        currentStage: 'lead',
        status: 'pending',
        createdAt: '2024-12-30T11:00:00Z',
        updatedAt: '2024-12-30T11:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-002', name: 'Priya Patel', number: '9876543211', email: 'priya@email.com', remarks: 'Product shoot' }
        },
        history: []
    },
    {
        id: 'ORD-003',
        currentStage: 'lead',
        status: 'pending',
        createdAt: '2024-12-30T12:00:00Z',
        updatedAt: '2024-12-30T12:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-003', name: 'Amit Kumar', number: '9876543212', email: 'amit@email.com', remarks: 'Corporate event' }
        },
        history: []
    },
    // Requirement stage (2 pending)
    {
        id: 'ORD-004',
        currentStage: 'requirement',
        status: 'pending',
        createdAt: '2024-12-29T10:00:00Z',
        updatedAt: '2024-12-29T15:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-004', name: 'Sneha Gupta', number: '9876543213', email: 'sneha@email.com', remarks: 'Birthday party' }
        },
        history: []
    },
    {
        id: 'ORD-005',
        currentStage: 'requirement',
        status: 'pending',
        createdAt: '2024-12-29T11:00:00Z',
        updatedAt: '2024-12-29T16:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-005', name: 'Vikram Singh', number: '9876543214', email: 'vikram@email.com', remarks: 'Fashion shoot' }
        },
        history: []
    },
    // Sample stage (2 pending)
    {
        id: 'ORD-006',
        currentStage: 'sample',
        status: 'pending',
        createdAt: '2024-12-28T10:00:00Z',
        updatedAt: '2024-12-28T18:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-006', name: 'Meera Joshi', number: '9876543215', email: 'meera@email.com', remarks: 'Pre-wedding shoot' },
            requirement: { requirements: ['Pre-Wedding Shoot', 'Drone Shots', 'Album Design'], notes: 'Full day shoot at palace' }
        },
        history: []
    },
    {
        id: 'ORD-007',
        currentStage: 'sample',
        status: 'pending',
        createdAt: '2024-12-28T12:00:00Z',
        updatedAt: '2024-12-28T19:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-007', name: 'Karan Mehta', number: '9876543216', email: 'karan@email.com', remarks: 'Restaurant photos' },
            requirement: { requirements: ['Product Photography', 'Photo Editing'], notes: 'Food and interior photography' }
        },
        history: []
    },
    // Quotation stage (2 pending)
    {
        id: 'ORD-008',
        currentStage: 'quotation',
        status: 'pending',
        createdAt: '2024-12-27T10:00:00Z',
        updatedAt: '2024-12-28T10:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-008', name: 'Anita Roy', number: '9876543217', email: 'anita@email.com', remarks: 'Baby shower event' },
            requirement: { requirements: ['Birthday Party', 'Video Coverage', 'Photo Editing'], notes: 'Baby shower celebration coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Showed previous baby shower samples', sampleDate: '2024-12-28' }
        },
        history: []
    },
    {
        id: 'ORD-009',
        currentStage: 'quotation',
        status: 'pending',
        createdAt: '2024-12-27T11:00:00Z',
        updatedAt: '2024-12-28T11:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-009', name: 'Deepak Verma', number: '9876543218', email: 'deepak@email.com', remarks: 'Office headshots' },
            requirement: { requirements: ['Portrait Session', 'Photo Editing'], notes: 'Professional headshots for 50 employees' },
            sample: { sampleType: 'Design Sample', sampleDetails: 'Corporate headshot portfolio shown', sampleDate: '2024-12-27' }
        },
        history: []
    },
    // Negotiation stage (2 pending)
    {
        id: 'ORD-010',
        currentStage: 'negotiation',
        status: 'pending',
        createdAt: '2024-12-26T10:00:00Z',
        updatedAt: '2024-12-27T15:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-010', name: 'Pooja Agarwal', number: '9876543219', email: 'pooja@email.com', remarks: 'Engagement ceremony' },
            requirement: { requirements: ['Wedding Photography', 'Video Coverage', 'Drone Shots'], notes: 'Engagement event photography' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Engagement portfolio shared', sampleDate: '2024-12-26' },
            quotation: { quotationNo: 'QT-202410', quotationDate: '2024-12-26', quotationAmount: '50000', baseAmount: '42373', gstPercent: '18', gstAmount: '7627', totalAmount: '50000', validTill: '2025-01-15', terms: 'Advance 50%, balance after delivery' }
        },
        history: []
    },
    {
        id: 'ORD-011',
        currentStage: 'negotiation',
        status: 'pending',
        createdAt: '2024-12-26T12:00:00Z',
        updatedAt: '2024-12-27T16:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-011', name: 'Rajesh Kapoor', number: '9876543220', email: 'rajesh@email.com', remarks: 'Product catalog' },
            requirement: { requirements: ['Product Photography', 'Photo Editing', 'Album Design'], notes: 'Product photography for 100 items' },
            sample: { sampleType: 'Product Sample', sampleDetails: 'E-commerce product samples shown', sampleDate: '2024-12-26' },
            quotation: { quotationNo: 'QT-202411', quotationDate: '2024-12-26', quotationAmount: '75000', baseAmount: '63559', gstPercent: '18', gstAmount: '11441', totalAmount: '75000', validTill: '2025-01-20', terms: '30% advance, 70% on completion' }
        },
        history: []
    },
    // Final Decision stage (2 pending)
    {
        id: 'ORD-012',
        currentStage: 'finalDecision',
        status: 'pending',
        createdAt: '2024-12-25T10:00:00Z',
        updatedAt: '2024-12-26T14:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-012', name: 'Sanjay Mishra', number: '9876543221', email: 'sanjay@email.com', remarks: 'Wedding ceremony' },
            requirement: { requirements: ['Wedding Photography', 'Pre-Wedding Shoot', 'Video Coverage', 'Album Design'], notes: 'Full wedding coverage 2 days' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Wedding album samples shown', sampleDate: '2024-12-25' },
            quotation: { quotationNo: 'QT-202412', quotationDate: '2024-12-25', quotationAmount: '150000', baseAmount: '127119', gstPercent: '18', gstAmount: '22881', totalAmount: '150000', validTill: '2025-01-25', terms: '50% advance' },
            negotiation: { negotiatedAmount: '125000', discount: '17', negotiationNotes: 'Client negotiated for discount' }
        },
        history: []
    },
    {
        id: 'ORD-013',
        currentStage: 'finalDecision',
        status: 'pending',
        createdAt: '2024-12-25T11:00:00Z',
        updatedAt: '2024-12-26T15:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-013', name: 'Neha Sharma', number: '9876543222', email: 'neha@email.com', remarks: 'Maternity shoot' },
            requirement: { requirements: ['Portrait Session', 'Photo Editing'], notes: 'Outdoor maternity photoshoot' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Maternity portfolio shared', sampleDate: '2024-12-25' },
            quotation: { quotationNo: 'QT-202413', quotationDate: '2024-12-25', quotationAmount: '25000', baseAmount: '21186', gstPercent: '18', gstAmount: '3814', totalAmount: '25000', validTill: '2025-01-30', terms: 'Full payment in advance' },
            negotiation: { negotiatedAmount: '22000', discount: '12', negotiationNotes: 'Package deal offered' }
        },
        history: []
    },
    // Order Place stage (2 pending)
    {
        id: 'ORD-014',
        currentStage: 'orderPlace',
        status: 'pending',
        createdAt: '2024-12-24T10:00:00Z',
        updatedAt: '2024-12-25T12:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-014', name: 'Vivek Pandey', number: '9876543223', email: 'vivek@email.com', remarks: 'Anniversary celebration' },
            requirement: { requirements: ['Corporate Event', 'Video Coverage', 'Photo Editing'], notes: '25th anniversary party coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Event coverage samples', sampleDate: '2024-12-24' },
            quotation: { quotationNo: 'QT-202414', quotationDate: '2024-12-24', quotationAmount: '35000', baseAmount: '29661', gstPercent: '18', gstAmount: '5339', totalAmount: '35000', validTill: '2025-02-01', terms: '50% advance' },
            negotiation: { negotiatedAmount: '32000', discount: '9', negotiationNotes: 'Repeat customer discount' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-25', decisionNotes: 'Approved by client' }
        },
        history: []
    },
    {
        id: 'ORD-015',
        currentStage: 'orderPlace',
        status: 'pending',
        createdAt: '2024-12-24T11:00:00Z',
        updatedAt: '2024-12-25T13:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-015', name: 'Kavita Reddy', number: '9876543224', email: 'kavita@email.com', remarks: 'Fashion portfolio' },
            requirement: { requirements: ['Portrait Session', 'Photo Editing', 'Album Design'], notes: 'Model portfolio shoot' },
            sample: { sampleType: 'Design Sample', sampleDetails: 'Fashion portfolio samples', sampleDate: '2024-12-24' },
            quotation: { quotationNo: 'QT-202415', quotationDate: '2024-12-24', quotationAmount: '45000', baseAmount: '38136', gstPercent: '18', gstAmount: '6864', totalAmount: '45000', validTill: '2025-02-05', terms: 'Payment before shoot' },
            negotiation: { negotiatedAmount: '40000', discount: '11', negotiationNotes: 'Student discount applied' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-25', decisionNotes: 'Client confirmed' }
        },
        history: []
    },
    // Search Photographers stage (2 pending)
    {
        id: 'ORD-016',
        currentStage: 'searchPhotographers',
        status: 'pending',
        createdAt: '2024-12-23T10:00:00Z',
        updatedAt: '2024-12-24T14:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-016', name: 'Arjun Nair', number: '9876543225', email: 'arjun@email.com', remarks: 'Corporate event' },
            requirement: { requirements: ['Corporate Event', 'Video Coverage', 'Drone Shots'], notes: 'Annual day function coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Corporate event samples', sampleDate: '2024-12-23' },
            quotation: { quotationNo: 'QT-202416', quotationDate: '2024-12-23', quotationAmount: '60000', baseAmount: '50847', gstPercent: '18', gstAmount: '9153', totalAmount: '60000', validTill: '2025-02-10', terms: '40% advance' },
            negotiation: { negotiatedAmount: '55000', discount: '8', negotiationNotes: 'Bulk booking discount' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-24', decisionNotes: 'Approved' },
            orderPlace: { orderNumber: 'ORD-230001', orderDate: '2024-12-24', deliveryAddress: 'Grand Hyatt, Mumbai' }
        },
        history: []
    },
    // Payment stage (2 pending)
    {
        id: 'ORD-017',
        currentStage: 'payment',
        status: 'pending',
        createdAt: '2024-12-22T10:00:00Z',
        updatedAt: '2024-12-23T16:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-017', name: 'Sunita Iyer', number: '9876543226', email: 'sunita@email.com', remarks: 'Housewarming' },
            requirement: { requirements: ['Wedding Photography', 'Video Coverage'], notes: 'Griha pravesh ceremony coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Traditional ceremony samples', sampleDate: '2024-12-22' },
            quotation: { quotationNo: 'QT-202417', quotationDate: '2024-12-22', quotationAmount: '28000', baseAmount: '23729', gstPercent: '18', gstAmount: '4271', totalAmount: '28000', validTill: '2025-02-15', terms: '50% advance' },
            negotiation: { negotiatedAmount: '25000', discount: '11', negotiationNotes: 'Festival offer' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-23', decisionNotes: 'Confirmed booking' },
            orderPlace: { orderNumber: 'ORD-220001', orderDate: '2024-12-23', deliveryAddress: 'Jubilee Hills, Hyderabad' },
            searchPhotographers: { photographerName: 'Suresh Kumar', photographerContact: '9888777666', shootDate: '2025-03-15', shootLocation: 'Jubilee Hills, Hyderabad' }
        },
        history: []
    },
    // Upload Image stage (2 pending)
    {
        id: 'ORD-018',
        currentStage: 'uploadImage',
        status: 'pending',
        createdAt: '2024-12-21T10:00:00Z',
        updatedAt: '2024-12-22T18:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-018', name: 'Rakesh Bhatia', number: '9876543227', email: 'rakesh@email.com', remarks: 'Birthday party' },
            requirement: { requirements: ['Birthday Party', 'Video Coverage', 'Photo Editing'], notes: '50th birthday celebration' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Party coverage samples', sampleDate: '2024-12-21' },
            quotation: { quotationNo: 'QT-202418', quotationDate: '2024-12-21', quotationAmount: '20000', baseAmount: '16949', gstPercent: '18', gstAmount: '3051', totalAmount: '20000', validTill: '2025-02-20', terms: 'Full payment in advance' },
            negotiation: { negotiatedAmount: '18000', discount: '10', negotiationNotes: 'Referred by existing client' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-22', decisionNotes: 'Booking confirmed' },
            orderPlace: { orderNumber: 'ORD-210001', orderDate: '2024-12-22', deliveryAddress: 'Farmhouse, Gurgaon' },
            searchPhotographers: { photographerName: 'Anil Sharma', photographerContact: '9888777665', shootDate: '2024-12-25', shootLocation: 'Farmhouse, Gurgaon' },
            payment: { paymentAmount: '18000', paymentMode: 'UPI', paymentDate: '2024-12-22', transactionId: 'UPI123456789' }
        },
        history: []
    },
    // Editing stage (2 pending)
    {
        id: 'ORD-019',
        currentStage: 'editing',
        status: 'pending',
        createdAt: '2024-12-20T10:00:00Z',
        updatedAt: '2024-12-22T10:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-019', name: 'Geeta Sharma', number: '9876543228', email: 'geeta@email.com', remarks: 'Baby naming ceremony' },
            requirement: { requirements: ['Wedding Photography', 'Photo Editing', 'Album Design'], notes: 'Naming ceremony coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Baby event samples', sampleDate: '2024-12-20' },
            quotation: { quotationNo: 'QT-202419', quotationDate: '2024-12-20', quotationAmount: '15000', baseAmount: '12712', gstPercent: '18', gstAmount: '2288', totalAmount: '15000', validTill: '2025-02-25', terms: 'Payment on delivery' },
            negotiation: { negotiatedAmount: '15000', discount: '0', negotiationNotes: 'No discount needed' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-21', decisionNotes: 'Confirmed' },
            orderPlace: { orderNumber: 'ORD-200001', orderDate: '2024-12-21', deliveryAddress: 'Koramangala, Bangalore' },
            searchPhotographers: { photographerName: 'Vijay Kumar', photographerContact: '9888777664', shootDate: '2024-12-22', shootLocation: 'Koramangala, Bangalore' },
            payment: { paymentAmount: '7500', paymentMode: 'Bank Transfer', paymentDate: '2024-12-21', transactionId: 'NEFT567890' },
            uploadImage: { imageCount: '250', uploadDate: '2024-12-23', driveLink: 'https://drive.google.com/sample1', notes: 'Raw photos uploaded' }
        },
        history: []
    },
    // Quality Check stage (2 pending)
    {
        id: 'ORD-020',
        currentStage: 'qualityCheck',
        status: 'pending',
        createdAt: '2024-12-19T10:00:00Z',
        updatedAt: '2024-12-21T16:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-020', name: 'Mohan Das', number: '9876543229', email: 'mohan@email.com', remarks: 'Temple inauguration' },
            requirement: { requirements: ['Wedding Photography', 'Video Coverage', 'Drone Shots'], notes: 'Temple opening ceremony photos' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Religious event samples', sampleDate: '2024-12-19' },
            quotation: { quotationNo: 'QT-202420', quotationDate: '2024-12-19', quotationAmount: '30000', baseAmount: '25424', gstPercent: '18', gstAmount: '4576', totalAmount: '30000', validTill: '2025-03-01', terms: '50% advance' },
            negotiation: { negotiatedAmount: '27000', discount: '10', negotiationNotes: 'Temple committee discount' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-20', decisionNotes: 'Approved by committee' },
            orderPlace: { orderNumber: 'ORD-190001', orderDate: '2024-12-20', deliveryAddress: 'Tirumala, Andhra Pradesh' },
            searchPhotographers: { photographerName: 'Krishna Rao', photographerContact: '9888777663', shootDate: '2024-12-21', shootLocation: 'Tirumala, Andhra Pradesh' },
            payment: { paymentAmount: '13500', paymentMode: 'Cash', paymentDate: '2024-12-20', transactionId: '' },
            uploadImage: { imageCount: '500', uploadDate: '2024-12-22', driveLink: 'https://drive.google.com/sample2', notes: 'High res photos' },
            editing: { editorName: 'Ramesh Editor', editedCount: '300', editingDate: '2024-12-24', editedLink: 'https://drive.google.com/edited1' }
        },
        history: []
    },
    // Final Delivery stage (2 pending)
    {
        id: 'ORD-021',
        currentStage: 'finalDelivery',
        status: 'pending',
        createdAt: '2024-12-18T10:00:00Z',
        updatedAt: '2024-12-22T14:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-021', name: 'Lakshmi Menon', number: '9876543230', email: 'lakshmi@email.com', remarks: 'Onam celebration' },
            requirement: { requirements: ['Corporate Event', 'Video Coverage', 'Photo Editing'], notes: 'Onam festival event coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Festival event samples', sampleDate: '2024-12-18' },
            quotation: { quotationNo: 'QT-202421', quotationDate: '2024-12-18', quotationAmount: '22000', baseAmount: '18644', gstPercent: '18', gstAmount: '3356', totalAmount: '22000', validTill: '2025-03-05', terms: 'Advance payment' },
            negotiation: { negotiatedAmount: '20000', discount: '9', negotiationNotes: 'Early booking discount' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-19', decisionNotes: 'Booking confirmed' },
            orderPlace: { orderNumber: 'ORD-180001', orderDate: '2024-12-19', deliveryAddress: 'MG Road, Kochi' },
            searchPhotographers: { photographerName: 'Prasad Nair', photographerContact: '9888777662', shootDate: '2024-12-20', shootLocation: 'MG Road, Kochi' },
            payment: { paymentAmount: '20000', paymentMode: 'UPI', paymentDate: '2024-12-19', transactionId: 'UPI987654321' },
            uploadImage: { imageCount: '400', uploadDate: '2024-12-21', driveLink: 'https://drive.google.com/sample3', notes: 'All photos uploaded' },
            editing: { editorName: 'Sunil Editor', editedCount: '200', editingDate: '2024-12-23', editedLink: 'https://drive.google.com/edited2' },
            qualityCheck: { qcStatus: 'Approved', qcBy: 'QC Manager', qcDate: '2024-12-24', qcRemarks: 'Ready for delivery' }
        },
        history: []
    },
    // Completed order (in history)
    {
        id: 'ORD-022',
        currentStage: 'finalDelivery',
        status: 'completed',
        createdAt: '2024-12-15T10:00:00Z',
        updatedAt: '2024-12-20T16:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-022', name: 'Suresh Pillai', number: '9876543231', email: 'suresh@email.com', remarks: 'Wedding photography' },
            requirement: { requirements: ['Wedding Photography', 'Pre-Wedding Shoot', 'Video Coverage', 'Drone Shots', 'Album Design'], notes: 'Destination wedding coverage' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Destination wedding portfolio', sampleDate: '2024-12-15' },
            quotation: { quotationNo: 'QT-202422', quotationDate: '2024-12-15', quotationAmount: '200000', baseAmount: '169492', gstPercent: '18', gstAmount: '30508', totalAmount: '200000', validTill: '2024-12-18', terms: '50% advance' },
            negotiation: { negotiatedAmount: '180000', discount: '10', negotiationNotes: 'Package deal' },
            finalDecision: { decision: 'Yes', decisionDate: '2024-12-16', decisionNotes: 'Confirmed' },
            orderPlace: { orderNumber: 'ORD-150001', orderDate: '2024-12-16', deliveryAddress: 'Goa Beach Resort' },
            searchPhotographers: { photographerName: 'Team Alpha', photographerContact: '9888777661', shootDate: '2024-12-17', shootLocation: 'Goa Beach Resort' },
            payment: { paymentAmount: '90000', paymentMode: 'Bank Transfer', paymentDate: '2024-12-16', transactionId: 'NEFT123456' },
            uploadImage: { imageCount: '1000', uploadDate: '2024-12-18', driveLink: 'https://drive.google.com/sample4', notes: 'Professional shots' },
            editing: { editorName: 'Pro Editor Team', editedCount: '500', editingDate: '2024-12-19', editedLink: 'https://drive.google.com/edited3' },
            qualityCheck: { qcStatus: 'Approved', qcBy: 'Senior QC', qcDate: '2024-12-19', qcRemarks: 'Excellent work' },
            finalDelivery: { deliveryDate: '2024-12-20', deliveryMode: 'Drive Link', finalPayment: '90000', paymentMode: 'UPI', customerFeedback: 'Amazing work! Highly recommended.' }
        },
        history: []
    },
    // Closed/Rejected order
    {
        id: 'ORD-023',
        currentStage: 'finalDecision',
        status: 'closed',
        createdAt: '2024-12-14T10:00:00Z',
        updatedAt: '2024-12-16T12:00:00Z',
        stageData: {
            lead: { leadNo: 'LN-023', name: 'Ramesh Yadav', number: '9876543232', email: 'ramesh@email.com', remarks: 'Budget photography' },
            requirement: { requirements: ['Corporate Event', 'Photo Editing'], notes: 'Event photography' },
            sample: { sampleType: 'Photo Sample', sampleDetails: 'Basic samples shown', sampleDate: '2024-12-14' },
            quotation: { quotationNo: 'QT-202423', quotationDate: '2024-12-14', quotationAmount: '40000', baseAmount: '33898', gstPercent: '18', gstAmount: '6102', totalAmount: '40000', validTill: '2024-12-20', terms: 'Full advance' },
            negotiation: { negotiatedAmount: '35000', discount: '12', negotiationNotes: 'Client wanted more discount' },
            finalDecision: { decision: 'No', decisionDate: '2024-12-16', decisionNotes: 'Client found cheaper option' }
        },
        history: []
    }
];

export function OrderProvider({ children }) {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load orders from localStorage or use dummy data
    useEffect(() => {
        try {
            const stored = localStorage.getItem(ORDER_STORAGE_KEY);
            if (stored) {
                const parsedOrders = JSON.parse(stored);
                // If no orders exist, load dummy data
                if (parsedOrders.length === 0) {
                    setOrders(DUMMY_ORDERS);
                    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(DUMMY_ORDERS));
                } else {
                    setOrders(parsedOrders);
                }
            } else {
                // No stored data, use dummy data
                setOrders(DUMMY_ORDERS);
                localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(DUMMY_ORDERS));
            }
        } catch (err) {
            console.error("Error loading orders:", err);
            setOrders(DUMMY_ORDERS);
            localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(DUMMY_ORDERS));
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Save orders to localStorage whenever they change
    useEffect(() => {
        if (!isLoading) {
            localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
        }
    }, [orders, isLoading]);

    // Create new order (starts at Lead stage)
    const createOrder = (leadData) => {
        const newOrder = {
            id: generateId(),
            currentStage: 'lead',
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            stageData: {
                lead: {
                    ...leadData,
                    completedAt: null
                }
            },
            history: [
                {
                    stage: 'lead',
                    action: 'created',
                    timestamp: new Date().toISOString(),
                    data: leadData
                }
            ]
        };

        setOrders(prev => [...prev, newOrder]);
        return newOrder;
    };

    // Move order to next stage
    const moveToNextStage = (orderId, stageData = {}) => {
        setOrders(prev => prev.map(order => {
            if (order.id !== orderId) return order;

            const currentStageIndex = STAGES.findIndex(s => s.key === order.currentStage);
            if (currentStageIndex === -1 || currentStageIndex >= STAGES.length - 1) {
                return order;
            }

            const nextStage = STAGES[currentStageIndex + 1];

            return {
                ...order,
                currentStage: nextStage.key,
                updatedAt: new Date().toISOString(),
                stageData: {
                    ...order.stageData,
                    [order.currentStage]: {
                        ...order.stageData[order.currentStage],
                        completedAt: new Date().toISOString()
                    },
                    [nextStage.key]: {
                        ...stageData,
                        completedAt: null
                    }
                },
                history: [
                    ...order.history,
                    {
                        stage: nextStage.key,
                        action: `moved_from_${order.currentStage}`,
                        timestamp: new Date().toISOString(),
                        data: stageData
                    }
                ]
            };
        }));
    };

    // Update stage data without moving
    const updateStageData = (orderId, stageKey, data) => {
        setOrders(prev => prev.map(order => {
            if (order.id !== orderId) return order;

            return {
                ...order,
                updatedAt: new Date().toISOString(),
                stageData: {
                    ...order.stageData,
                    [stageKey]: {
                        ...order.stageData[stageKey],
                        ...data
                    }
                }
            };
        }));
    };

    // Close order (Final Decision = No)
    const closeOrder = (orderId, reason = '') => {
        setOrders(prev => prev.map(order => {
            if (order.id !== orderId) return order;

            return {
                ...order,
                status: 'closed',
                updatedAt: new Date().toISOString(),
                stageData: {
                    ...order.stageData,
                    finalDecision: {
                        ...order.stageData.finalDecision,
                        decision: 'No',
                        reason,
                        completedAt: new Date().toISOString()
                    }
                },
                history: [
                    ...order.history,
                    {
                        stage: 'finalDecision',
                        action: 'closed',
                        timestamp: new Date().toISOString(),
                        data: { decision: 'No', reason }
                    }
                ]
            };
        }));
    };

    // Complete order (Final Delivery done)
    const completeOrder = (orderId, finalData = {}) => {
        setOrders(prev => prev.map(order => {
            if (order.id !== orderId) return order;

            return {
                ...order,
                status: 'completed',
                updatedAt: new Date().toISOString(),
                stageData: {
                    ...order.stageData,
                    finalDelivery: {
                        ...order.stageData.finalDelivery,
                        ...finalData,
                        completedAt: new Date().toISOString()
                    }
                },
                history: [
                    ...order.history,
                    {
                        stage: 'finalDelivery',
                        action: 'completed',
                        timestamp: new Date().toISOString(),
                        data: finalData
                    }
                ]
            };
        }));
    };

    // Get orders by stage (pending at this stage)
    const getOrdersByStage = (stageKey) => {
        return orders.filter(order =>
            order.currentStage === stageKey && order.status === 'pending'
        );
    };

    // Get history for stage (orders that passed through this stage)
    const getStageHistory = (stageKey) => {
        return orders.filter(order => {
            const stageIndex = STAGES.findIndex(s => s.key === stageKey);
            const currentStageIndex = STAGES.findIndex(s => s.key === order.currentStage);

            if (order.status === 'closed' && stageKey === 'finalDecision') {
                return order.stageData.finalDecision?.decision === 'No';
            }

            if (order.status === 'completed' && stageKey === 'finalDelivery') {
                return true;
            }

            return currentStageIndex > stageIndex;
        });
    };

    // Get order by ID
    const getOrderById = (orderId) => {
        return orders.find(order => order.id === orderId);
    };

    // Get all orders
    const getAllOrders = () => orders;

    // Get stage stats
    const getStageStats = () => {
        const stats = {};
        STAGES.forEach(stage => {
            stats[stage.key] = {
                pending: getOrdersByStage(stage.key).length,
                history: getStageHistory(stage.key).length
            };
        });
        return stats;
    };

    // Delete order
    const deleteOrder = (orderId) => {
        setOrders(prev => prev.filter(order => order.id !== orderId));
    };

    // Reset to dummy data
    const resetToDummyData = () => {
        setOrders(DUMMY_ORDERS);
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(DUMMY_ORDERS));
    };

    return (
        <OrderContext.Provider value={{
            orders,
            isLoading,
            createOrder,
            moveToNextStage,
            updateStageData,
            closeOrder,
            completeOrder,
            getOrdersByStage,
            getStageHistory,
            getOrderById,
            getAllOrders,
            getStageStats,
            deleteOrder,
            resetToDummyData,
            STAGES
        }}>
            {children}
        </OrderContext.Provider>
    );
}

export function useOrders() {
    const ctx = useContext(OrderContext);
    if (!ctx) throw new Error("useOrders must be used inside OrderProvider");
    return ctx;
}
