import { useState } from 'react';
import PropTypes from 'prop-types';
import { Search, ChevronUp, ChevronDown, Eye, ArrowRight, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

const DataTable = ({
    data = [],
    columns = [],
    onView,
    onMoveNext,
    onDelete,
    showMoveButton = true,
    moveButtonLabel = 'Move to Next',
    emptyMessage = 'No data available'
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    // Check if any action handlers are provided
    const hasActions = onView || (showMoveButton && onMoveNext) || onDelete;

    // Filter data based on search
    const filteredData = data.filter(item => {
        if (!searchTerm) return true;
        const searchLower = searchTerm.toLowerCase();
        return columns.some(col => {
            const value = item[col.key];
            if (value === null || value === undefined) return false;
            return String(value).toLowerCase().includes(searchLower);
        });
    });

    // Sort data
    const sortedData = [...filteredData].sort((a, b) => {
        if (!sortConfig.key) return 0;

        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal === bVal) return 0;

        const comparison = aVal < bVal ? -1 : 1;
        return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const renderSortIcon = (key) => {
        if (sortConfig.key !== key) {
            return <ChevronUp size={14} className="opacity-30" />;
        }
        return sortConfig.direction === 'asc'
            ? <ChevronUp size={14} className="text-sky-600" />
            : <ChevronDown size={14} className="text-sky-600" />;
    };

    const renderCellValue = (item, column) => {
        const value = item[column.key];

        if (column.render) {
            return column.render(value, item);
        }

        if (column.type === 'status') {
            return <StatusBadge status={value} />;
        }

        if (column.type === 'date') {
            return value ? new Date(value).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            }) : '-';
        }

        if (column.type === 'datetime') {
            return value ? new Date(value).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }) : '-';
        }

        return value ?? '-';
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-sky-100 overflow-hidden">
            {/* Search Bar */}
            <div className="p-4 border-b border-sky-50">
                <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-400" />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-sky-50 border border-sky-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="bg-sky-50/50">
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    onClick={() => column.sortable !== false && handleSort(column.key)}
                                    className={`px-4 py-3 text-left text-xs font-semibold text-sky-700 uppercase tracking-wider ${column.sortable !== false ? 'cursor-pointer hover:bg-sky-100' : ''}`}
                                >
                                    <div className="flex items-center gap-1">
                                        {column.label}
                                        {column.sortable !== false && renderSortIcon(column.key)}
                                    </div>
                                </th>
                            ))}
                            {hasActions && (
                                <th className="px-4 py-3 text-right text-xs font-semibold text-sky-700 uppercase tracking-wider">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-50">
                        {sortedData.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-4 py-12 text-center text-gray-500">
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            sortedData.map((item, index) => (
                                <tr
                                    key={item.id || index}
                                    className="hover:bg-sky-50/30 transition-colors"
                                >
                                    {columns.map((column) => (
                                        <td key={column.key} className="px-4 py-3 text-sm text-gray-700">
                                            {renderCellValue(item, column)}
                                        </td>
                                    ))}
                                    {hasActions && (
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {onView && (
                                                    <button
                                                        onClick={() => onView(item)}
                                                        className="p-2 text-gray-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                )}
                                                {showMoveButton && onMoveNext && (
                                                    <button
                                                        onClick={() => onMoveNext(item)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-sky-500 hover:bg-sky-600 rounded-lg transition-all shadow-sm"
                                                    >
                                                        {moveButtonLabel}
                                                        <ArrowRight size={14} />
                                                    </button>
                                                )}
                                                {onDelete && (
                                                    <button
                                                        onClick={() => onDelete(item)}
                                                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-sky-50 bg-sky-50/30">
                <p className="text-xs text-gray-500">
                    Showing {sortedData.length} of {data.length} entries
                </p>
            </div>
        </div>
    );
};

DataTable.propTypes = {
    data: PropTypes.array,
    columns: PropTypes.arrayOf(PropTypes.shape({
        key: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        type: PropTypes.oneOf(['text', 'status', 'date', 'datetime']),
        sortable: PropTypes.bool,
        render: PropTypes.func
    })),
    onView: PropTypes.func,
    onMoveNext: PropTypes.func,
    onDelete: PropTypes.func,
    showMoveButton: PropTypes.bool,
    moveButtonLabel: PropTypes.string,
    emptyMessage: PropTypes.string
};

export default DataTable;
