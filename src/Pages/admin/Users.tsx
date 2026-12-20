import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from 'services/config';
import { formatDate } from 'utils/format';
import type { User } from 'types/user';
import 'styles/admin.css';

const extractUsers = (data: unknown): User[] => {
  if (Array.isArray(data)) return data as User[];
  const obj = data as { users?: User[]; data?: User[] } | null;
  return obj?.users || obj?.data || [];
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await axios.get<unknown>(`${API_URL}/users`, { signal: controller.signal });
        setUsers(extractUsers(data));
      } catch (err) {
        if (axios.isCancel(err)) return;
        console.error('Failed to fetch users', err);
        setError((axios.isAxiosError(err) && err.response?.data?.error) || 'Something went wrong while loading the users.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  const term = searchTerm.trim().toLowerCase();
  const filtered = users.filter(
    (u) => (u.username || '').toLowerCase().includes(term) || (u.email || '').toLowerCase().includes(term)
  );

  return (
    <section>
      <div className="admin-head">
        <h1 className="admin-title">Users</h1>
        {!loading && !error && (
          <span className="admin-count">{users.length} {users.length === 1 ? 'user' : 'users'}</span>
        )}
        <input
          type="search"
          placeholder="Search by name or email…"
          aria-label="Search users"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-control admin-search"
        />
      </div>

      {loading && <p className="admin-note" role="status">Loading users…</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      {!loading && !error &&
        (filtered.length === 0 ? (
          <p className="admin-note">{searchTerm ? 'No users match your search.' : 'No users registered yet.'}</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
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
                {filtered.map((user, index) => (
                  <tr key={user.userId ?? user._id ?? index}>
                    <td>
                      <div className="admin-person">
                        <span className="admin-avatar" aria-hidden="true">
                          {(user.username || '?').charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <strong>{user.username}</strong>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{user.userId ?? '—'}</td>
                    <td>{user.contact || 'N/A'}</td>
                    <td>{user.address || 'N/A'}</td>
                    <td>{formatDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </section>
  );
}