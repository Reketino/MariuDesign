import type { ReactNode } from "react";


type StoreLayoutProps = {
    children: ReactNode;
};

export default function StoreLayout({
    children,
}: StoreLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col">
            <div className="flex-1">
                {children}
            </div>
        </div>
    );
}