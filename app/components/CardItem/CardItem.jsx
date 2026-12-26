'use client';
import styles from './style.module.scss';
import Image from 'next/image';
import { Swiper, SwiperSlide, useSwiper } from 'swiper/react';
import { A11y, Pagination } from 'swiper/modules';
import { AddToCartButton, FavoriteBtn } from '../index';

import Link from 'next/link';

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const apiUrl = `${process.env.NEXT_PUBLIC_DOMAIN}`

function ImageNavigation() {
    const swiper = useSwiper();
    return (
        <>
            <button type="button" className={`${styles.image_arrow} ${styles.image_arrow_prev}`} aria-label="Предыдущее изображение" onClick={() => swiper.slidePrev()}>‹</button>
            <button type="button" className={`${styles.image_arrow} ${styles.image_arrow_next}`} aria-label="Следующее изображение" onClick={() => swiper.slideNext()}>›</button>
        </>
    );
}

function CardItem({ element }) {
    const {
        title,
        price,
        amount,
        promoName,
        modern,
        imgs,
        id,
        hit
    } = element;

    return (
        <div className={styles.card}>
            <div className={styles.swiper_image_wrapper}>
                {imgs?.length > 0 ?
                    <Swiper
                        spaceBetween={20}
                        loop={imgs.length > 1}
                        className={styles.image_slider}
                        modules={[A11y, Pagination]}
                        pagination={imgs.length > 1 ? { clickable: true } : false}
                        a11y={{ paginationBulletMessage: 'Перейти к изображению {{index}}' }}

                    >
                        {imgs?.map((img, idx) => {
                            return (
                                <SwiperSlide key={idx}>
                                    <Link href={`products/${id}`}>
                                        <div className={styles.img_wrapper}>
                                            <Image
                                                src={`${apiUrl}${img?.url}`}
                                                alt={title}
                                                width={305}
                                                objectFit='contain'
                                                height={360}
                                                className={styles.card_image}
                                                placeholder="blur"
                                                blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQ0MiIgaGVpZ2h0PSIxMTg5IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNjY2MiIC8+PC9zdmc+" priority
                                            />
                                        </div>
                                    </Link>
                                </SwiperSlide>
                            )
                        })}
                        {imgs.length > 1 && <ImageNavigation />}
                    </Swiper>
                    :
                    <div className={styles.img_wrapper}>
                        <Image
                            src={`/placeholder-image.jpg`}
                            alt={title}
                            width={305}
                            objectFit='contain'
                            height={360}
                            className={styles.card_image}
                            placeholder="blur"
                            blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQ0MiIgaGVpZ2h0PSIxMTg5IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNjY2MiIC8+PC9zdmc+" priority
                        />
                    </div>
                }

                <Link href={`products/${id}`} className={styles.name}>
                    {title}
                </Link>
                <div className={styles.badges_container}>
                    {modern === true && (
                        <div className={styles.hit_badge}>
                            <span>Новинка</span>
                        </div>
                    )}
                    {/* {hit === true && (
                        <div className={styles.hit_badge}>
                            <span>Хит</span>
                        </div>
                    )} */}

                    {promoName && (
                        <div className={styles.promo_badge}>
                            {promoName}
                        </div>
                    )}
                </div>

                <FavoriteBtn element={element} />

                <div className={styles.price_container}>
                    {price ? (
                        <p className={styles.item_sale_price}>{price.toLocaleString('ru-Ru')} Р / шт.</p>
                    ) : (
                        <p className={styles.item_sale_price}>уточнить цену</p>
                    )}
                </div>

            </div>
            <div className={styles.btn_wrapper}>
                {!price || amount === 0
                    ? (
                        <p className={`${styles.item_outstore}`}>Нет в наличии</p>
                    )
                    : (
                        // Тут поменялась логика, теперь переход на страницу товара через Link
                        // <AddToCartButton item={element} text={'Подробнее'} />
                        <Link href={`products/${id}`} className={styles.btn}>Подробнее</Link>
                    )
                }

            </div>
        </div>
    );
}

export default CardItem;
