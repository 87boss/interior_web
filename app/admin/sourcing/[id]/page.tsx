import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import EditSourcingClient from './EditSourcingClient';

export default async function EditSourcingPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params;

    // Verify existence (optional but good for server rendering check)
    // Or just let client handle it.

    return (
        <Suspense fallback={<div className="p-8 text-center text-gray-500">載入中...</div>}>
            <EditSourcingClient id={id} />
        </Suspense>
    );
}
