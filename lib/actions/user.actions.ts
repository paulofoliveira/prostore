'use server';

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { signInFormSchema, signUpFormSchema } from "../validators";
import { signIn, signOut } from "@/auth";
import { db } from "@/src/prisma/db";
import { hash } from "bcrypt-ts";
import { formatError } from "../utils";

export async function getUserById(userId: string) {
    const user = await db.orm.public.User.where({ id: userId }).first();

    if (!user) {
        throw new Error("User not found");
    }

    return user;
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
