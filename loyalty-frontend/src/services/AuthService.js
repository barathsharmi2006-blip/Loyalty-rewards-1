// Auth — no real auth endpoint in backend; handled via localStorage mock
export const login = (credentials) => Promise.resolve(credentials); // replaced by AuthContext mock
export const logout = () => localStorage.clear();
