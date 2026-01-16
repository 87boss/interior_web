import { use } from 'react';
import EditProductClient from './EditProductClient';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  return <EditProductClient productId={resolvedParams.id} />;
}
