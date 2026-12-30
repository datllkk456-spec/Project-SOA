let categoriesPromise;
let productsPromise;

export async function loadMockCategories() {
  categoriesPromise ??= fetch("/assets/data/categories.json").then((response) => {
    if (!response.ok) throw new Error("Không tải được danh mục.");
    return response.json();
  });
  return categoriesPromise;
}

export async function loadMockProducts() {
  productsPromise ??= fetch("/assets/data/products.json").then((response) => {
    if (!response.ok) throw new Error("Không tải được sản phẩm.");
    return response.json();
  });
  return productsPromise;
}
