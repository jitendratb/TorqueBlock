import TorqueBlockApi from "@/lib/api";

const shoppableVideoService = {
    getPublished: async ({ limit = 12, page = 1, productFamily, product, tag } = {}) => {
        try {
            const params = { limit, page };
            if (productFamily) params.productFamily = productFamily;
            if (product) params.product = product;
            if (tag) params.tag = tag;
            const response = await TorqueBlockApi.get('/shoppable-videos/published', { params });
            return response;
        } catch (error) {
            console.error("Error fetching shoppable videos:", error?.message || error);
            return null;
        }
    },
};

export default shoppableVideoService;
