import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLoginMutation, useSignupMutation } from '../../api/authApi';
import { setCredentials } from './authSlice';
import { baseApi } from '../../api/baseApi';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [serverError, setServerError] = useState(null);
  const [login, { isLoading: logging }] = useLoginMutation();
  const [signup, { isLoading: signing }] = useSignupMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const res = mode === 'login' ? await login(values).unwrap() : await signup(values).unwrap();
      dispatch(setCredentials({ token: res.token, userId: res.userId }));
      dispatch(baseApi.util.resetApiState());
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(e?.data?.message || 'Не удалось выполнить запрос');
    }
  };

  const isLoading = logging || signing;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="idea-form" noValidate>
      <h1>{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
      <label>
        Email
        <input
          type="email"
          {...register('email', { required: 'Укажите email' })}
          autoComplete="email"
        />
        {errors.email && <span className="error">{errors.email.message}</span>}
      </label>
      <label>
        Пароль
        <input
          type="password"
          {...register('password', {
            required: 'Укажите пароль',
            minLength: { value: 6, message: 'Минимум 6 символов' },
          })}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
        {errors.password && <span className="error">{errors.password.message}</span>}
      </label>
      {serverError && <span className="error">{serverError}</span>}
      <button type="submit" disabled={isLoading}>
        {isLoading ? '…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
      </button>
      <p style={{ fontSize: 14 }}>
        {mode === 'login' ? (
          <>
            Нет аккаунта?{' '}
            <button type="button" className="btn-link" onClick={() => setMode('signup')}>
              Зарегистрироваться
            </button>
          </>
        ) : (
          <>
            Уже есть аккаунт?{' '}
            <button type="button" className="btn-link" onClick={() => setMode('login')}>
              Войти
            </button>
          </>
        )}
      </p>
    </form>
  );
}