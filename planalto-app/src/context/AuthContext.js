import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api, definirToken } from '../services/api';

// Login, dados do usuário e saldo agora vêm da API (back-end com PostgreSQL).
// O token fica só na memória: fechar o app = sair da conta.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = useCallback(async (cpf, senha) => {
    const { token, usuario } = await api.entrar(cpf, senha); // lança ErroApi se falhar
    definirToken(token);
    setUser(usuario);
    return usuario;
  }, []);

  const logout = useCallback(() => {
    definirToken(null);
    setUser(null);
  }, []);

  // Busca saldo atualizado (depois de uma recarga aprovada, por exemplo)
  const refreshUser = useCallback(async () => {
    const { usuario } = await api.eu();
    setUser(usuario);
    return usuario;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: Boolean(user),
      isAdmin: user?.perfil === 'admin',
      balance: user?.saldo ?? 0,
      login,
      logout,
      refreshUser,
    }),
    [user, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return context;
}
