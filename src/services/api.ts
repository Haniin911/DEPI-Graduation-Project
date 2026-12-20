import axios from 'axios';
import type { AppDispatch, RootState } from '../app/store'; // type فقط، مفيش circular
import { logout } from '../features/auth/authSlice';
import { BASE_URL } from './config';

axios.defaults.baseURL = BASE_URL;

type StoreLike = {
  getState: () => RootState;
  dispatch: AppDispatch;
};

let initialized = false;

export function setupAxios(store: StoreLike): void {
  if (initialized) return; // يمنع تكرار الـ interceptors (مثلاً مع hot reload)
  initialized = true;

  axios.interceptors.request.use(
    (config) => {
      const token = store.getState().auth.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  axios.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        store.dispatch(logout());
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
}