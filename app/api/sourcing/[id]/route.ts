import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const item = await prisma.sourcingItem.findUnique({
            where: { id },
        });

        if (!item) {
            return NextResponse.json({ error: 'Item not found' }, { status: 404 });
        }

        return NextResponse.json(item);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching item' }, { status: 500 });
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await req.json();
        const {
            name, description, price,
            quantity, vendorName, vendorUrl, note,
            imageUrl, images, category, status,
            costPrice, storePrice, competitorPrice, barcode,
            productOptions
        } = body;

        // Construct update data dynamically to allow partial updates
        const updateData: any = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = Number(price);
        if (quantity !== undefined || productOptions !== undefined) {
            // Recalculate quantity if either quantity or options changed (or both)
            // However, to do this correctly we might need the OTHER field if not provided.
            // But simpler heuristic: 
            // If productOptions is being updated, force recalculation of quantity based on IT.
            // If only quantity is updated and NO options update, use quantity.
            // Realistically, we should check: 

            let finalQuantity = quantity !== undefined ? Number(quantity) : undefined;
            const optionsToCheck = productOptions !== undefined ? productOptions : undefined; // If undefined, we can't sync unless we fetch existing. 
            // Wait, for PUT, if we update options, we MUST update quantity. If we don't update options, we presume quantity update is valid OR irrelevant.
            // But if we update options, we need to OVERRIDE quantity.

            if (productOptions) {
                try {
                    const optionsData = JSON.parse(productOptions);
                    if (optionsData?.options && Array.isArray(optionsData.options) && optionsData.options.length > 0) {
                        finalQuantity = optionsData.options.reduce((sum: number, opt: any) => sum + (Number(opt.stock) || 0), 0);
                    }
                } catch (e) { }
            } else if (quantity !== undefined) {
                // No new options provided, just updating quantity. 
                // We ideally should check if EXISTING item has options, but that requires a fetch.
                // For now, assume if no options provided in body, we trust the quantity provided.
                // BUT if quantity is missing and we aren't updating options, we do nothing.
            }

            if (finalQuantity !== undefined) updateData.quantity = finalQuantity;
        }

        // Fix: The above block is complex to insert into the existing flat list of keys.
        // Let's rewrite the quantity assignment line specifically to be safer.

        // SIMPLIFIED STRATEGY for PATCH/PUT without fetching:
        // If `productOptions` is in body, calculate quantity from it and IGNORE `body.quantity`.
        // If `productOptions` is NOT in body, use `body.quantity` if present.

        if (productOptions) {
            try {
                const optionsData = JSON.parse(productOptions);
                if (optionsData?.options && Array.isArray(optionsData.options) && optionsData.options.length > 0) {
                    updateData.quantity = optionsData.options.reduce((sum: number, opt: any) => sum + (Number(opt.stock) || 0), 0);
                } else {
                    // Options provided but empty/invalid? Fallback to quantity if parsed.
                    // Or just don't set it? 
                    // If options are cleared, maybe default to 1?
                    if (quantity !== undefined) updateData.quantity = Number(quantity);
                }
            } catch (e) { console.error(e); }
        } else if (quantity !== undefined) {
            updateData.quantity = Number(quantity);
        }
        if (vendorName !== undefined) updateData.vendorName = vendorName;
        if (vendorUrl !== undefined) updateData.vendorUrl = vendorUrl;
        if (note !== undefined) updateData.note = note;
        if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
        if (images !== undefined) updateData.images = images;
        if (category !== undefined) updateData.category = category;
        if (status !== undefined) updateData.status = status;
        if (costPrice !== undefined) updateData.costPrice = costPrice ? Number(costPrice) : null;
        if (storePrice !== undefined) updateData.storePrice = storePrice ? Number(storePrice) : null;
        if (competitorPrice !== undefined) updateData.competitorPrice = competitorPrice ? Number(competitorPrice) : null;
        if (barcode !== undefined) updateData.barcode = barcode;
        if (productOptions !== undefined) updateData.productOptions = productOptions;

        const updatedItem = await prisma.sourcingItem.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json(updatedItem);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Error updating item' }, { status: 500 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.sourcingItem.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'Item deleted' });
    } catch (error) {
        return NextResponse.json({ error: 'Error deleting item' }, { status: 500 });
    }
}
