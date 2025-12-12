import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { v4 as uuidv4 } from 'uuid';

export default function CentralRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace(`/central/${uuidv4()}`);
  }, []);
  return null;
}
