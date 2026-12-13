import { prisma } from "@/app/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcrypt";

export async function POST(request: NextRequest, response: NextResponse) {
    const data = await request.json();
        console.log('data received:', data);
        try {
    const existingUser = await prisma.users.findUnique({
        where: {
            email: data.email
        }
    })
    if (existingUser) {
         throw new Error("User already exists!");
    }
    await prisma.users.create({
        data: {
            email: data.email,
            password: await hash(data.password, 10),
            firstName: data.firstName,
            lastName: data.lastName,
        }
    })
        console.log('Signup successful:');
        return NextResponse.json({ message: "Signup route is working!",status: 200 });
        } catch(error){
        console.error('Signup failed:', error);
        throw new Error('Signup route failed!');
    }
} 