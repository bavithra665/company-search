export interface FilterOption {
  value: string;
  count: number;
}

interface SearchFiltersProps {
  states: FilterOption[];
  statuses: FilterOption[];
  state: string;
  status: string;
  onStateChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

export function SearchFilters({
  states,
  statuses,
  state,
  status,
  onStateChange,
  onStatusChange,
}: SearchFiltersProps) {
  return (
    <div className="filter-grid">
      <label className="filter-field">
        <span className="filter-label">STATE</span>
        <span className="select-wrap">
          <select
            className="filter-select"
            value={state}
            onChange={(event) => onStateChange(event.target.value)}
          >
            <option value="">All states</option>
            {states.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value} ({item.count})
              </option>
            ))}
          </select>
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </label>

      <label className="filter-field">
        <span className="filter-label">COMPANY STATUS</span>
        <span className="select-wrap">
          <select
            className="filter-select"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value} ({item.count})
              </option>
            ))}
          </select>
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </label>
      <p className="filter-helper">Refine your results by registered office or current status.</p>
    </div>
  );
}
