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
    
}