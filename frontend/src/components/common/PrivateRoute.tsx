// src/components/common/PrivateRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth, UserRole } from '../../context/AuthContext';

interface PrivateRouteProps {
  children: React.ReactNode;
  /**
   * Флаг, требующий, чтобы пользователь был неавторизован
   */
  requireUnauth?: boolean;
  /**
   * Роли, которые имеют доступ к маршруту
   */
  allowedRoles?: UserRole[];
  /**
   * Сообщение об ошибке при отсутствии доступа
   */
  accessDeniedMessage?: string;
}

/**
 * Компонент для защиты маршрутов, требующих аутентификации.
 * 
 * Использование:
 * ```tsx
 * <PrivateRoute>
 *   <ProtectedComponent />
 * </PrivateRoute>
 * ```
 * 
 * Или для страниц, доступных только неавторизованным:
 * ```tsx
 * <PrivateRoute requireUnauth>
 *   <LoginPage />
 * </PrivateRoute>
 * ```
 */
export const PrivateRoute: React.FC<PrivateRouteProps> = ({
  children,
  requireUnauth = false,
  allowedRoles = [],
  accessDeniedMessage = 'You do not have permission to access this page.',
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Показываем индикатор загрузки при проверке аутентификации
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Для маршрутов, требующих отсутствия авторизации (логин, регистрация)
  if (requireUnauth) {
    // Если пользователь уже авторизован, редиректим на главную
    if (user) {
      return <Navigate to="/" state={{ from: location }} replace />;
    }
    // Иначе показываем страницу
    return <>{children}</>;
  }

  // Для обычных защищенных маршрутов
  if (!user) {
    // Редирект на страницу логина с сохранением текущего URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Проверка ролей, если они указаны
  if (allowedRoles.length > 0) {
    const hasRequiredRole = allowedRoles.some((role: UserRole) => 
      user.roles?.includes(role)
    );

    if (!hasRequiredRole) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '80vh',
            textAlign: 'center',
          }}
        >
          <h1>Access Denied</h1>
          <p style={{ color: 'gray' }}>{accessDeniedMessage}</p>
          <button
            onClick={() => window.history.back()}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Go Back
          </button>
        </Box>
      );
    }
  }

  // Если все проверки пройдены, рендерим дочерние элементы
  return <>{children}</>;
};

export const withPrivateRoute = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options?: Omit<PrivateRouteProps, 'children'>
): React.FC<P> => {
  const ComponentWithPrivateRoute: React.FC<P> = (props) => {
    return (
      <PrivateRoute {...options}>
        <WrappedComponent {...props} />
      </PrivateRoute>
    );
  };
  
  ComponentWithPrivateRoute.displayName = `WithPrivateRoute(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return ComponentWithPrivateRoute;
};

/**
 * Хук для проверки доступа к маршрутам
 */
export const useRouteAccess = () => {
  const { user, isLoading } = useAuth();

  const checkAccess = (allowedRoles?: UserRole[]): {
    hasAccess: boolean;
    isLoading: boolean;
    missingRoles?: UserRole[];
  } => {
    if (isLoading) {
      return { hasAccess: false, isLoading: true };
    }

    if (!user) {
      return { hasAccess: false, isLoading: false };
    }

    if (allowedRoles && allowedRoles.length > 0) {
      const userRoles = user.roles || [];
      const hasRequiredRole = allowedRoles.some((role: UserRole) => 
        userRoles.includes(role)
      );
      
      if (!hasRequiredRole) {
        const missingRoles = allowedRoles.filter(role => 
          !userRoles.includes(role)
        );
        return { 
          hasAccess: false, 
          isLoading: false, 
          missingRoles 
        };
      }
    }

    return { hasAccess: true, isLoading: false };
  };

  return { checkAccess };
};