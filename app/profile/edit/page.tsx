import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ProfileEditForm from "./ProfileEditForm";

export default async function ProfileEditPage() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        redirect("/login");
    }

    const user = await prisma.user.findUnique({
        where: {
            email: session.user.email,
        },
    });

    if (!user) {
        redirect("/login");
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <ProfileEditForm user={user} />
        </div>
    );
}
