import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from 'app/hooks';
import { logout } from 'features/auth/authSlice';
import { toast } from 'utils/toast';

export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return () => {
    dispatch(logout());
    toast('success', 'Logged out');
    navigate('/login', { replace: true });
  };
}