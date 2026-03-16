export default interface Review {
    createdAt: string;
    userCommentary: string;
    userName: string;
    items: [{
        name: string;
        photo: string;
        price: {
            discounts: [{
                type: string;
                amount: number;
                calculationType: string;
            }],
            finalPrice: number;
            originalPrice: number;
        },
    }];
    pillRating: number;
    userAvatar: string;
}