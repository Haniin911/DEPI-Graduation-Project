// يطلّع نص الرسالة من أي حاجة اتعملها unwrap() أو catch
export function extractMessage(err: unknown, fallback = ''): string {
  if (typeof err === 'string') return err;
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return fallback;
}