import { useRef, useState } from 'react';
import { createEnquiryReference, submitEnquiry } from './enquiry';

export function useEnquirySubmission() {
  const [status, setStatus] = useState('idle');
  const [reference, setReference] = useState(null);
  const requestReference = useRef(null);
  const sending = useRef(false);

  async function submit(payload) {
    if (sending.current) return false;
    sending.current = true;
    setStatus('sending');
    try {
      requestReference.current ??= createEnquiryReference();
      const result = await submitEnquiry(payload, { reference: requestReference.current });
      setReference(result.reference);
      setStatus('success');
      return true;
    } catch {
      setStatus('error');
      return false;
    } finally {
      sending.current = false;
    }
  }

  function reset() {
    requestReference.current = null;
    setReference(null);
    setStatus('idle');
  }

  function clearError() {
    setStatus(current => current === 'error' ? 'idle' : current);
  }

  return { status, reference, submit, reset, clearError };
}
