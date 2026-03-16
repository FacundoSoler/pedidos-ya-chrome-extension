import { reactive } from "vue";
import Review from "./Review";

export const appState = reactive({
    backgroundData: [] as Review[],
});