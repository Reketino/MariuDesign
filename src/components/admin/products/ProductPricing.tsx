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
                        <input
                            id="product-price"
                            name="price"
                            type="number"
                            min="0.01"
                            max="99999999.99"
                            step="0.01"
                            required
                            value={value}
                            onChange={(event) => 
                                onChange(event.target.value)
                            }
                            disabled={disabled}
                            placeholder="99.00"
                            className="
                                w-full rounded-lg border border-zinc-700
                                bg-zinc-950 px-4 py-3 pr-16
                                text-sm text-white outline-none
                                transition placeholder:text-zinc-600
                                focus:border-zinc-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        />

                        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-zinc-500">
                            NOK
                        </span>
                    </div>

                    <p className="text-xs text-zinc-500">
                        Example: 99.00 NOK
                    </p>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">
                        Base currency
                    </label>

                    <div className="flex h-11.5 items-center rounded-lg border border-zinc-800 bg-zinc-900 px-4">
                        
                        <span className="text-sm text-zinc-300">
                            NOK - Norwegian krone
                        </span>
                    </div>

                    <p className="text-xs text-zinc-500">
                        Currency conversion will be handled automatically
                        for visitors.
                    </p>
                </div>
            </div>
        </section>
    )
}