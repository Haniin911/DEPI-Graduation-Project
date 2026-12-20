import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 1800,
  timerProgressBar: true,
});

export const toast = (icon: 'success' | 'info' | 'warning' | 'error', title: string): void => {
  void Toast.fire({ icon, title });
};