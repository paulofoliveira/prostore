'use server';

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { paymentMethodSchema, shippingAddressSchema, signInFormSchema, signUpFormSchema, updateProfileSchema, updateUserSchema } from "../validators";
import { auth, signIn, signOut } from "@/auth";
import { db } from "@/src/prisma/db";
import { hash } from "bcrypt-ts";
import { formatError } from "../utils";
import { ShippingAddress } from "@/types";
import { z } from "zod";
import { PAGE_SIZE } from "../constants";
import { revalidatePath } from "next/cache";

export async function getUserById(userId: string) {
    const user = await db.orm.public.User.where({ id: userId }).first();

    if (!user) {
        throw new Error("User not found");
    }

    return user;
}

// Get all users for the admin dashboard:

export async function getAllUsers({ limit = PAGE_SIZE, page, searchText = '' }: {
    limit?: number;
    page: number;
    searchText?: string;
}) {
    const session = await auth();

    if (session?.user?.role !== 'admin') {
        throw new Error('User is not authorized');
    }

    const users = db.orm.public.User;

    const normalizedSearchText = searchText.trim().toLocaleLowerCase();
    const data = await users
        .select('id', 'name', 'email', 'role', 'createdAt')
        .orderBy((user) => user.createdAt.desc())
        .all();

    const filteredUsers = data.filter((user) =>
        !normalizedSearchText || user.name.toLocaleLowerCase().includes(normalizedSearchText)
    );

    return {
        data: filteredUsers.slice((page - 1) * limit, page * limit),
        totalPages: Math.ceil(filteredUsers.length / limit),
    };
}

// Delete a user from the admin dashboard:
export async function deleteUser(userId: string) {
    try {
        const session = await auth();

        if (session?.user?.role !== 'admin') {
            throw new Error('User is not authorized');
        }

        const user = await getUserById(userId);
        await db.orm.public.User.where({ id: user.id }).delete();
        revalidatePath('/admin/users');

        return {
            success: true,
            message: 'User deleted successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}

export async function updateUser(data: z.infer<typeof updateUserSchema>) {
    try {
        const session = await auth();

        if (session?.user?.role !== 'admin') {
            throw new Error('User is not authorized');
        }

        const user = updateUserSchema.parse(data);
        await db.orm.public.User.where({ id: user.id }).update({
            name: user.name,
            email: user.email,
            role: user.role,
        });
        revalidatePath('/admin/users');

        return {
            success: true,
            message: 'User updated successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}

export async function updateUserAddress(data: ShippingAddress) {
    try {
        const address = shippingAddressSchema.parse(data);
        const session = await auth();
        const userId = session?.user?.id;

        if (!userId) {
            throw new Error("User not found");
        }

        const user = await getUserById(userId);

        await db.orm.public.User.where({ id: user.id }).update({ address });

        return {
            success: true,
            message: "User address updated successfully"
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}

// Sign in the user with credentials:

export async function signInUserWithCredentials(prevState: unknown, formData: FormData) {
    try {

        const user = signInFormSchema.parse({
            email: formData.get('email'),
            password: formData.get('password')
        });

        await signIn('credentials', user);

        return {
            success: true,
            message: "Signed in successfully"
        };

    } catch (error) {
        if (isRedirectError(error)) {
            throw error;
        }

        return {
            success: false,
            message: "Invalid email or password"
        };
    }
}

// Sign user out:

export async function signOutUser() {
    await signOut();
}

// Sign up user:

export async function signUpUser(prevState: unknown, formData: FormData) {

    try {

        const user = signUpFormSchema.parse({
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password"),
            confirmPassword: formData.get("confirmPassword")
        });

        const existingUser = await db.orm.public.User.where({ email: user.email }).first();

        if (existingUser) {
            return {
                success: false,
                message: "Email already exists"
            };
        }

        const hashedPassword = await hash(user.password, 10);

        await db.orm.public.User.create({
            name: user.name,
            email: user.email,
            password: hashedPassword,
            address: {},
        });

        await signIn('credentials', {
            email: user.email,
            password: user.password
        });

        return {
            success: true,
            message: "User registered successfully"
        };

    } catch (error) {

        if (isRedirectError(error)) {
            throw error;
        }

        return {
            success: false,
            message: formatError(error)
        };
    }
}

// Update user's payment method

export async function updateUserPaymentMethod(data: z.infer<typeof paymentMethodSchema>) {
    try {
        const paymentMethod = paymentMethodSchema.parse(data);
        const session = await auth();
        const userId = session?.user?.id;

        if (!userId) {
            throw new Error("User not found");
        }

        const user = await getUserById(userId);

        await db.orm.public.User.where({ id: user.id }).update({
            paymentMethod: paymentMethod.type,
        });

        return {
            success: true,
            message: "Payment method updated successfully"
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}

// Update the user profile:

export async function updateProfile(data: z.infer<typeof updateProfileSchema>) {
    try {
        const { name } = updateProfileSchema.parse(data);
        const session = await auth();
        const userId = session?.user?.id;

        if (!userId) {
            throw new Error("User not found");
        }

        const user = await getUserById(userId);

        if (!user) {
            throw new Error("User not found");
        }

        await db.orm.public.User.where({ id: userId }).update({ name });

        return {
            success: true,
            message: "Profile updated successfully"
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}
