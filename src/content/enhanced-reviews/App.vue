<script setup lang="ts">
import { appState } from './store';
import starFull from '../../assets/review-full-star.svg';
import starEmpty from '../../assets/review-empty-star.svg';
</script>

<template>
    <section class="py-enhanced">
        <h2 class="newReviewsSection">
            Reviews Detalladas - (Experiencia Mejorada - NUEVO)
        </h2>
        <div class="review" v-for="review in appState.backgroundData">
            <div class="reviewRow">
                <div>
                    <img style="border-radius: 50%;" width="32px" height="32px" :src="review.userAvatar">
                </div>

                <div class="reviewContent">
                    <div class="reviewHeader">
                        <div class="userNameAndStars">
                            <div class="userName">{{ review.userName }}</div>
                            <img class="reviewStar" :src="starFull" v-for="n in review.pillRating"
                                :key="`full-${n}`">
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

    .reviewStar {
        width:"12px";
    }

    .reviewDate {
    white-space: nowrap;
    margin-left: 10px;
    }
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