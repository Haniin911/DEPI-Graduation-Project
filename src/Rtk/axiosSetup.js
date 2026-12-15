import axios from 'axios';
import store from './Store';
import { logout } from './Slices/Auth';
import { BASE_URL } from '../config';
// لو الملف في src/components أو src/Pages

import { API_URL } from '../config';
axios.defaults.baseURL = BASE_URL;
axios.interceptors.request.use(
    (config) => {
        const state = store.getState();
        const token = state.auth.token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            store.dispatch(logout());
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
