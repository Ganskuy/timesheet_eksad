import { createContext, useContext, useState, type ReactNode } from "react";

type Field = "date_from" | "date_to" | "project_id";
type Filters = Partial<Record<Field, string>>;
type FilterStore = {
  values: Record<string, Filters>;
  update: (scope: string, field: Field, value: string) => void;
};

const FilterContext = createContext<FilterStore | null>(null);

export function WorkspaceFilters({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<Record<string, Filters>>({});
  function update(scope: string, field: Field, value: string) {
    setValues((previous) => ({
      ...previous,
      [scope]: { ...previous[scope], [field]: value },
    }));
  }
  return (
    <FilterContext.Provider value={{ values, update }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useWorkspaceFilters(scope: string) {
  const store = useContext(FilterContext);
  if (!store) throw new Error("Workspace filters require a provider");
  return {
    filters: store.values[scope] ?? {},
    setFilter: (field: Field, value: string) =>
      store.update(scope, field, value),
  };
}
