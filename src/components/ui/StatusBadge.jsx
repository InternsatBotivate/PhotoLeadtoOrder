import PropTypes from 'prop-types';

const StatusBadge = ({ status, size = 'md' }) => {
    const getStatusStyles = () => {
        switch (status?.toLowerCase()) {
            case 'pending':
                return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'completed':
                return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'closed':
                return 'bg-red-100 text-red-700 border-red-200';
            case 'in_progress':
                return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'yes':
                return 'bg-green-100 text-green-700 border-green-200';
            case 'no':
                return 'bg-red-100 text-red-700 border-red-200';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    const getSizeStyles = () => {
        switch (size) {
            case 'sm':
                return 'text-xs px-2 py-0.5';
            case 'lg':
                return 'text-sm px-4 py-1.5';
            default:
                return 'text-xs px-3 py-1';
        }
    };

    const displayText = status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown';

    return (
        <span className={`inline-flex items-center font-semibold rounded-full border ${getStatusStyles()} ${getSizeStyles()}`}>
            {displayText}
        </span>
    );
};

StatusBadge.propTypes = {
    status: PropTypes.string,
    size: PropTypes.oneOf(['sm', 'md', 'lg'])
};

export default StatusBadge;
