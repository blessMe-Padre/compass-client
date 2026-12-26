function asArray(value) {
    if (Array.isArray(value)) return value;
    if (typeof value !== 'string') return [];
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function getVariants(product) {
    const sizes = asArray(product.razmer);
    if (sizes.length) {
        const stocks = asArray(product.couts_razmer);
        return sizes.map((size, index) => ({
            size: String(size ?? '').trim(),
            inStock: Number(stocks[index]) > 0,
        }));
    }
    return [{
        size: String(product.size ?? '').trim(),
        inStock: product.amount != null ? Number(product.amount) > 0 : product.statusProduct === 'stock',
    }];
}

export function filterSearchProducts(products, size, inStock, sort) {
    const result = products.filter(product => getVariants(product).some(variant =>
        (!size || variant.size === size) && (!inStock || variant.inStock)
    ));
    if (sort === 'price:asc' || sort === 'price:desc') {
        const direction = sort === 'price:asc' ? 1 : -1;
        result.sort((a, b) => {
            const first = Number(a.price);
            const second = Number(b.price);
            const firstValid = Number.isFinite(first) && first > 0;
            const secondValid = Number.isFinite(second) && second > 0;
            if (!firstValid || !secondValid) return Number(secondValid) - Number(firstValid);
            return (first - second) * direction;
        });
    }
    return result;
}
