// src/config.js
const rawUrl = process.env.REACT_APP_API_URL || '';

// بنشيل أي "/" أو "/api" في آخر الرابط عشان ما يتكررش
export const BASE_URL = rawUrl.replace(/\/+$/, '').replace(/\/api$/, '');
export const API_URL = `${BASE_URL}/api`;

export const getImageUrl = (path) => {
    if (!path) return '';
    if (/^(https?:|data:)/.test(path)) return path;
    return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};