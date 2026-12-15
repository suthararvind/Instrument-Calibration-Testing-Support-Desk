const priorityColor = { Low: 'secondary', Medium: 'warning', High: 'danger' };
const statusColor = { Open: 'primary', InProgress: 'info', Resolved: 'success', Closed: 'dark' };

export const PriorityBadge = ({ value }) => (
    <span className={`badge text-bg-${priorityColor[value] || 'secondary'}`}>{value}</span>
);

export const StatusBadge = ({ value }) => (
    <span className={`badge text-bg-${statusColor[value] || 'secondary'}`}>{value}</span>
);

export const CategoryBadge = ({ value }) => (
    <span className="badge text-bg-light border">{value}</span>
);