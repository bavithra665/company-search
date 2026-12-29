export interface SearchUrlState {
  query: string;
  state: string;
  status: string;
}

export function readSearchUrl(href: string): SearchUrlState {
  const params = new URL(href).searchParams;
  return {
    query: params.get("q") ?? "",
    state: params.get("state") ?? "",
    status: params.get("status") ?? "",
  };
}

export function buildSearchUrl(href: string, searchState: SearchUrlState): string {
  const url = new URL(href);
  for (const [key, value] of Object.entries({
    q: searchState.query,
    state: searchState.state,
    status: searchState.status,
  })) {
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
