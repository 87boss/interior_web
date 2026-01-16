'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const profileSchema = z.object({
    name: z.string().min(2, "名稱至少需要 2 個字元"),
    givenName: z.string().optional(),
    familyName: z.string().optional(),
    phoneNumber: z.string().optional(),
    address: z.string().optional(),
    lineId: z.string().optional(),
});

export async function updateProfile(prevState: any, formData: FormData) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return { message: "未登入", success: false };
    }

    const parse = profileSchema.safeParse({
        name: formData.get("name"),
        givenName: formData.get("givenName"),
        familyName: formData.get("familyName"),
        phoneNumber: formData.get("phoneNumber"),
        address: formData.get("address"),
        lineId: formData.get("lineId"),
    });

    if (!parse.success) {
        return { message: parse.error.issues[0].message, success: false };
    }

    try {
        const user = await prisma.user.update({
            where: { email: session.user.email },
            data: {
                name: parse.data.name,
                // @ts-ignore
                givenName: parse.data.givenName,
                // @ts-ignore
                familyName: parse.data.familyName,
                // @ts-ignore
                phoneNumber: parse.data.phoneNumber,
                // @ts-ignore
                address: parse.data.address,
                // @ts-ignore
                lineId: parse.data.lineId,
            },
        });

        revalidatePath("/profile/edit");
        return { message: "個人資訊更新成功", success: true };
    } catch (error) {
        console.error("Profile update error:", error);
        return { message: "更新失敗，請稍後再試", success: false };
    }
}
