"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ResetTestDataButton() {
    const router = useRouter();

    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
}