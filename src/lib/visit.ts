// Browser: what the visitor chose. Colour, order and kind of design last for the visit; the screen stays in this browser,
// because people keep their cooler. Without storage, everything lasts for the page.
export const remember = (key: string, value: string) => { try { sessionStorage.setItem(key, value); } catch { /* blocked */ } };
export const recall = (key: string) => { try { return sessionStorage.getItem(key) ?? ''; } catch { return ''; } };
const SCREEN = 'pst-screen';
export const rememberScreen = (id: string) => { try { localStorage.setItem(SCREEN, id); } catch { /* blocked */ } };
export const recallScreen = () => { try { return localStorage.getItem(SCREEN) ?? ''; } catch { return ''; } };
