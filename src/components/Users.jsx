// src/components/Users.js (admin)
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import './css/users.css';

// Supports both a plain array response and one wrapped in users/data
const extractList = (data) =>
    Array.isArray(data) ? data : data?.users || data?.data || [];

const formatDate = (iso) =>
    iso
        ? new Date(iso).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          })
        : '—';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError('');
                const token = localStorage.getItem('token');
                const { data } = await axios.get(`${API_URL}/users`, {
                    signal: controller.signal,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                });
                setUsers(extractList(data));
            } catch (err) {
                if (axios.isCancel(err)) return;
                console.error('Failed to fetch users', err);
                setError(err.response?.data?.error || 'Something went wrong while loading the users.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchUsers();
        return () => controller.abort();
    }, []);

    const term = searchTerm.trim().toLowerCase();
    const filteredUsers = users.filter(
        (user) =>
            (user.username || '').toLowerCase().includes(term) ||
            (user.email || '').toLowerCase().includes(term)
    );

    return (
        <div className="admin-users container my-5">
            <div className="admin-users-head">
                <h1 className="gradient-text">Users</h1>
                {!loading && !error && (
                    <span className="admin-users-count">
                        {users.length} {users.length === 1 ? 'user' : 'users'}
                    </span>
                )}

                <input
                    type="search"
                    placeholder="Search by name or email…"
                    aria-label="Search users"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control admin-users-search"
                />
            </div>

            {loading && (
                <div className="admin-users-status" role="status">
                    <span className="admin-users-spinner" aria-hidden="true" />
                    Loading users…
                </div>
            )}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && (
                filteredUsers.length === 0 ? (
                    <p className="admin-users-empty">
                        {searchTerm ? 'No users match your search.' : 'No users registered yet.'}
                    </p>
                ) : (
                    <div className="admin-users-wrap">
                        <table className="admin-users-table">
                            <thead>
                                <tr>
                                    <th scope="col">User</th>
                                    <th scope="col">ID</th>
                                    <th scope="col">Phone</th>
                                    <th scope="col">Address</th>
                                    <th scope="col">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user, index) => (
                                    <tr key={user.userId ?? user._id ?? index}>
                                        <td>
                                            <div className="admin-users-person">
                                                <span className="admin-users-avatar" aria-hidden="true">
                                                    {(user.username || '?').charAt(0).toUpperCase()}
                                                </span>
                                                <div>
                                                    <strong>{user.username}</strong>
                                                    <span>{user.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className="admin-users-id">{user.userId ?? '—'}</span></td>
                                        <td>{user.contact || 'N/A'}</td>
                                        <td>{user.address || 'N/A'}</td>
                                        <td>{formatDate(user.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            )}
        </div>
    );
};

export default Users;