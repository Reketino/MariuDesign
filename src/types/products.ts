export type ProductStatus = "published" | "draft" | "archived";

export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ProductImage = {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
};

export type ProductFile = {
  id: string;
  product_id: string;
  file_type: string;
  file_name: string;
  storage_path: string;
  version: string;
  created_at: string;
};

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  license: string | null;
  created_at: string;
  category_id: string | null;
  categories: ProductCategory[] | null;
  product_images: ProductImage[] | null;
  product_files?: ProductFile[] | null;
};

export type ProductFormData = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  license: string | null;
  category_id: string | null;
  product_images: ProductImage[] | null;
  product_files: ProductFile[] | null;
  product_prices?: ProductPrice[] | null;
};

export type ProductPrice = {
  id: string;
  product_id: string;
  currency: string;
  amount: number;
  created_at: string;
};
