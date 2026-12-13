import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import bcrypt from "bcrypt";


export async function POST(request: NextRequest, response: NextResponse) {
    const data = await request.json();
    const existingUser = await prisma.users.findUnique({
        where: {
            email: data.email
        }
    })

    if (!existingUser) {
        return NextResponse.json({ message: "User not found!" }, { status: 404 });
    }

    const isValid = existingUser && existingUser.password && await bcrypt.compare(data.password, existingUser.password)
    if(isValid) {
        return NextResponse.json({ message: "Login successful!",user: existingUser, status: 200 });
    } else {
        return NextResponse.json({ message: "Invalid email or password!"}, {status: 401 });
    }
} 