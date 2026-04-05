<template>
    <section class="py-enhanced">
        <h2 class="newReviewsSection">
            Reviews Detalladas - (Experiencia Mejorada - NUEVO)
        </h2>

        <select @change="ordersFilterSelected($event)" name="" id="">
            <option value="0">{{ `--- TODAS LAS ORDENES (${appState.backgroundData.length}) ---` }}</option>
            <option v-for="ordersQuantity in ordersFilterOptions" :value=ordersQuantity>{{ `${ordersQuantity} ordenes`
            }}</option>
        </select>

        <select @change="productFilterSelected($event)" id="productsFilter">
            <option value=""> --- TODOS LOS PRODUCTOS --- </option>
            <option v-for="product in productsFilterOptions" :value="product.name">{{ product.name + ` (${product.count}
                pedido/s)` }}</option>
        </select>

        <div v-if="selectedProduct" id="averageProductStars">
            <img class="reviewStar" :src="starFull" v-for="n in roundedAverageProductStars" :key="`full-${n}`">
            <p>{{ `Promedio puntaje: ${averageProductStars}` }}</p>
        </div>

        <div class="review" v-for="review in filteredBackgroundData">
            <div class="reviewRow">
                <div>
                    <img style="border-radius: 50%;" width="32px" height="32px" :src="review.userAvatar">
                </div>

                <div class="reviewContent">
                    <div class="reviewHeader">
                        <div class="userNameAndStars">
                            <div class="userName">{{ review.userName }}</div>
                            <img class="reviewStar" :src="starFull" v-for="n in review.pillRating" :key="`full-${n}`">
                            <img class="reviewStar" :src="starEmpty" v-for="n in (5 - review.pillRating)"
                                :key="`empty-${n}`">
                        </div>
                        <div class="reviewDate">
                            <span>{{ review.createdAt }}</span>
                        </div>

                    </div>

                    <div class="reviewOrderItems" v-if="review.items && review.items.length > 0">
                        <div class="orderItems" v-for="item in review.items">
                            - {{ item.name }}

                            <div class="image-preview">
                                <img class="thumb" width="16" height="16"
                                    :src="`https://pedidosya.dhmedia.io/image/pedidosya/products/${item.photo}`" />

                                <img class="preview"
                                    :src="`https://pedidosya.dhmedia.io/image/pedidosya/products/${item.photo}`" />
                            </div>

                        </div>
                    </div>
                    <div class="reviewCommentary">"{{ review.userCommentary }}"</div>
                </div>
            </div>

            <p></p>
            <hr>
        </div>

        <h2 class="legacyReviews">
            Reviews Originales de Pedidos Ya
        </h2>
    </section>
</template>

<script setup lang="ts">
import { appState } from './store';
import { computed, ref } from 'vue';
import starFull from '../../assets/review-full-star.svg';
import starEmpty from '../../assets/review-empty-star.svg';

const selectedProduct = ref('');
const averageProductStars = ref(1);
const orderNumbersTiers = ref<number[]>([10, 25, 50, 100, 250, 500]);
const selectedOrdersRange = ref(0);

const ordersFilterOptions = computed(() => {
    const availableOrderTierOptions = orderNumbersTiers.value.filter(x => x < appState.backgroundData.length);
    return availableOrderTierOptions;
});

const reviewsInOrdersRange = computed(() => {
    const allReviews = appState.backgroundData;
    const range = selectedOrdersRange.value;

    if (range === 0) return allReviews;
    return allReviews.slice(0, range);
})

const productsFilterOptions = computed(() => {
    const rangeFilteredOrders = reviewsInOrdersRange;
    const productCountsMap = new Map<string, number>();

    rangeFilteredOrders.value.flatMap(order => order.items).forEach(item => {
        const name = item.name;
        productCountsMap.set(name, (productCountsMap.get(name) || 0) + 1);
    })

    return Array.from(productCountsMap, ([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
})

const filteredBackgroundData = computed(() => {
    let filteredReviews = reviewsInOrdersRange.value;

    if (!selectedProduct.value) return filteredReviews;

    return filteredReviews = filteredReviews.filter(review =>
        review.items?.some(item => item.name === selectedProduct.value)
    );
});

const filteredRatings = computed(() => {
    console.log('called filteredRatings');
    averageProductStars.value = 0;

    const allProductScores = filteredBackgroundData.value.filter(review => review.items?.some(item => item.name === selectedProduct.value)).map(x => x.pillRating);
    if (allProductScores.length > 0) {
        const totalScore = allProductScores.reduce((acc, x) => acc + x, 0);
        const average = totalScore / allProductScores.length;
        averageProductStars.value = Number(average.toFixed(2));
    }
})

const roundedAverageProductStars = computed(() => {
    return Math.round(averageProductStars.value);
})

const productFilterSelected = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    selectedProduct.value = target.value;
}

const ordersFilterSelected = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    selectedOrdersRange.value = parseInt(target.value);
}

</script>

<style lang="scss">
.newReviewsSection {
    font-size: 14px;
    margin-bottom: 25px;
    text-decoration: underline;
    color: #b9b0ff !important
}

.reviewRow {
    display: flex;
    width: 100%;
}

.reviewHeader {
    display: flex;
    justify-content: space-between;

    .userName {
        margin-right: 5px;
    }

    .reviewDate {
        white-space: nowrap;
        margin-left: 10px;
    }
}

.reviewStar {
    width: "12px";
}

.reviewHalfStar {
    clip-path: inset(0 50% 0 0);
    margin-right: -8px;
}

#productsFilter,
#averageProductStars {
    margin-bottom: 20px;
}

.reviewContent {
    margin-left: 10px;
    flex-grow: 1;
}

.userNameAndStars {
    display: flex;
}

.legacyReviews {
    margin-top: 45px;
    color: #dddaa9;
}
</style>