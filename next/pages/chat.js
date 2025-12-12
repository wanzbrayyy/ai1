import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { v4 as uuidv4 } from 'uuid';

export default function ChatRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace(`/chat/${uuidv4()}`);
  }, []);
  return null;
}
