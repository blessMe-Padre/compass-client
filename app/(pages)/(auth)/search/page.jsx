'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { filterSearchProducts, getVariants } from './searchFilters.mjs';
import getProductWordForm from '@/app/utils/getProductWordForm';
import { CardItem, Preloader } from '@/app/components';

import styles from './style.module.scss';

const domain = `${process.env.NEXT_PUBLIC_DOMAIN}`;
const PAGE_SIZE = 24;
const FETCH_SIZE = 100;

function getPageItems(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, index) => index + 1);
    }

    const pages = new Set([1, total]);
    for (let page = current - 1; page <= current + 1; page += 1) {
        if (page > 1 && page < total) pages.add(page);
    }

    const sorted = [...pages].sort((a, b) => a - b);
    const items = [];

    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) {
            items.push(`gap-${sorted[index - 1]}`);
        }
        items.push(page);
    });

    return items;
}

export default function SearchResultsPage() {
    return (
        <Suspense>
            <SearchResultsContent />
        </Suspense>
    )
}

function SearchResultsContent() {
    const [dataList, setData] = useState([]);
    const [error, setError] = useState(false);
    const searchParams = useSearchParams();
    const router = useRouter();
    const query = searchParams.get('query') || '';
    const size = searchParams.get('size') || '';
    const inStock = searchParams.get('stock') === '1';
    const sort = searchParams.get('sort') || '';
    const [draftSize, setDraftSize] = useState(size);
    const [draftStock, setDraftStock] = useState(inStock);
    const [draftSort, setDraftSort] = useState(sort);
    const pageParam = Number(searchParams.get('page'));
    const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
    const [loading, setLoading] = useState(Boolean(query));

    useEffect(() => {
        setDraftSize(size);
        setDraftStock(inStock);
        setDraftSort(sort);
    }, [query, size, inStock, sort]);

    useEffect(() => {
        if (!query) {
            setData([]);
            setError(false);
            setLoading(false);
            return;
        }

        let cancelled = false;

        const fetchSearchResults = async () => {
            setLoading(true);
            setError(false);
            try {
                const products = [];
                let currentPage = 1;
                let pages = 1;
                do {
                    const url = `${domain}/api/products?filters[title][$containsi]=${encodeURIComponent(query)}&populate=*&pagination[page]=${currentPage}&pagination[pageSize]=${FETCH_SIZE}&sort=id:asc`;
                    const response = await fetch(url);
                    if (!response.ok) throw new Error(`Ошибка HTTP: ${response.status}`);
                    const result = await response.json();
                    if (cancelled) return;
                    if (!Array.isArray(result?.data) || !result?.meta?.pagination) throw new Error('Некорректный ответ поиска');
                    products.push(...result.data);
                    pages = result.meta.pagination.pageCount;
                    currentPage += 1;
                } while (currentPage <= pages);
                setData(products);
            } catch (error) {
                if (!cancelled) {
                    console.error('Ошибка загрузки объектов:', error);
                    setData([]);
                    setError(true);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchSearchResults();

        return () => {
            cancelled = true;
        };
    }, [query]);

    const sizes = useMemo(() => [...new Set(dataList.flatMap(product => getVariants(product).map(variant => variant.size)).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'ru', { numeric: true })), [dataList]);
    const filtered = useMemo(() => filterSearchProducts(dataList, size, inStock, sort), [dataList, size, inStock, sort]);
    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const visibleProducts = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const updateFilters = (changes) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(changes).forEach(([key, value]) => {
            if (value) params.set(key, value);
            else params.delete(key);
        });
        params.delete('page');
        router.push(`/search?${params.toString()}`);
    };

    const goToPage = (nextPage) => {
        if (nextPage < 1 || nextPage > pageCount || nextPage === page) return;

        const params = new URLSearchParams(searchParams.toString());
        params.delete('page');
        if (nextPage > 1) params.set('page', String(nextPage));
        router.push(`/search?${params.toString()}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const pageItems = getPageItems(currentPage, pageCount);

    return (
        <section>
            <div className="container">
                <h1 className={styles.title}>
                    {query ? `Результаты поиска для: ${query}` : 'Поиск'}
                </h1>

                {!query && <p className={styles.empty}>Введите запрос</p>}

                {query && (
                    <form className={styles.filters} onSubmit={(event) => {
                        event.preventDefault();
                        updateFilters({ size: draftSize, stock: draftStock ? '1' : '', sort: draftSort });
                    }}>
                        <label>Размер:
                            <select value={draftSize} onChange={(event) => setDraftSize(event.target.value)}>
                                <option value="">Все размеры</option>
                                {draftSize && !sizes.includes(draftSize) && <option value={draftSize}>{draftSize}</option>}
                                {sizes.map(value => <option key={value} value={value}>{value}</option>)}
                            </select>
                        </label>
                        <label>Сортировка:
                            <select value={draftSort} onChange={(event) => setDraftSort(event.target.value)}>
                                <option value="">По умолчанию</option>
                                <option value="price:asc">Сначала дешёвые</option>
                                <option value="price:desc">Сначала дорогие</option>
                            </select>
                        </label>
                        <label className={styles.stock}>
                            <input type="checkbox" checked={draftStock} onChange={(event) => setDraftStock(event.target.checked)} />
                            В наличии
                        </label>
                        <button type="submit">Применить</button>
                        <button type="button" onClick={() => {
                            setDraftSize('');
                            setDraftStock(false);
                            setDraftSort('');
                            updateFilters({ size: '', stock: '', sort: '' });
                        }}>Сбросить</button>
                    </form>
                )}

                {error && <p className={styles.empty} role="alert">Не удалось загрузить результаты поиска. Попробуйте обновить страницу.</p>}

                {query && !loading && !error && (
                    <p className={styles.count}>
                        {total > 0
                            ? `Найдено ${total} ${getProductWordForm(total)}`
                            : 'Ничего не найдено'}
                    </p>
                )}

                {loading && (
                    <div className={styles.status}>
                        <Preloader width={48} height={48} />
                    </div>
                )}

                {!loading && visibleProducts.length > 0 && (
                    <ul className={styles.list}>
                        {visibleProducts.map((item) => (
                            <li key={item.id}>
                                <CardItem element={item} />
                            </li>
                        ))}
                    </ul>
                )}

                {!loading && pageCount > 1 && (
                    <nav className={styles.pagination} aria-label="Страницы результатов поиска">
                        <button
                            type="button"
                            className={styles.page_btn}
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage <= 1}
                        >
                            Назад
                        </button>

                        {pageItems.map((item) => (
                            typeof item === 'number' ? (
                                <button
                                    key={item}
                                    type="button"
                                    className={`${styles.page_btn} ${item === currentPage ? styles.page_btn_active : ''}`}
                                    onClick={() => goToPage(item)}
                                    aria-current={item === currentPage ? 'page' : undefined}
                                >
                                    {item}
                                </button>
                            ) : (
                                <span key={item} className={styles.ellipsis}>…</span>
                            )
                        ))}

                        <button
                            type="button"
                            className={styles.page_btn}
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage >= pageCount}
                        >
                            Дальше
                        </button>
                    </nav>
                )}
            </div>
        </section>
    );
}
