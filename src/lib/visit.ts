// Browser: what the visitor chose, kept for the visit (colour, order, screen). Without storage it lasts for the page.
export const remember = (key: string, value: string) => { try { sessionStorage.setItem(key, value); } catch { /* blocked */ } };
export const recall = (key: string) => { try { return sessionStorage.getItem(key) ?? ''; } catch { return ''; } };
