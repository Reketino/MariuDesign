type ProductPricingProps = {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
};

export default function ProductPricing({
    value,
    onChange,
    disabled = false,
}: ProductPricingProps) {
    return (
        <section className="space-y-5 rounded-xl border border-white/[0.07] bg-[#111111] p-5 sm:p-6">
            <header>
                <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                    Store Settings
                </p>

                <h2 className="mt-2 text-xl font-semibold text-white">
                    Product pricing
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-400">
                    Set the base price for this product. All prices are
                    stored in Norwegian kroner.
                </p>
            </header>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="product-price"
                        className="text-sm font-medium text-zinc-300"
                    >
                        Product price
                    </label>

                    <div className="relative">
                        
                    </div>
                </div>
            </div>
        </section>
    )
}