
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
    try {
        const result = await db.query(
            "SELECT current_database() AS database, NOW() AS time"
        );

        return NextResponse.json({
            success: true,
            message: "PostgreSQL connected successfully!",
            database: result.rows[0].database,
            time: result.rows[0].time,
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Database connection failed",
            },
            { status: 500 }
        );
    }
}
