import PropTypes from 'prop-types';

const StageCard = ({ title, pendingCount, historyCount, icon: Icon, onClick }) => {
    return (
        <div
            onClick={onClick}
            className="relative overflow-hidden bg-white rounded-xl border border-sky-100 p-5 cursor-pointer hover:shadow-lg transition-all duration-300 group"
        >
            {/* Background Gradient */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-50 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />

            {/* Icon */}
            <div className="relative z-10 inline-flex items-center justify-center w-12 h-12 bg-sky-50 rounded-xl mb-4">
                {Icon && <Icon size={24} className="text-sky-500" />}
            </div>

            {/* Title */}
            <h3 className="relative z-10 text-sm font-semibold text-gray-700 mb-3">{title}</h3>

            {/* Stats */}
            <div className="relative z-10 flex items-center gap-4">
                <div>
                    <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
                    <p className="text-xs text-gray-500">Pending</p>
                </div>
                <div className="w-px h-8 bg-sky-100" />
                <div>
                    <p className="text-2xl font-bold text-gray-400">{historyCount}</p>
                    <p className="text-xs text-gray-500">History</p>
                </div>
            </div>

            {/* Hover Arrow */}
            <div className="absolute bottom-4 right-4 w-8 h-8 bg-sky-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </div>
        </div>
    );
};

StageCard.propTypes = {
    title: PropTypes.string.isRequired,
    pendingCount: PropTypes.number,
    historyCount: PropTypes.number,
    icon: PropTypes.elementType,
    onClick: PropTypes.func
};

export default StageCard;
