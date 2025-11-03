import axios from "axios";

const API_URL = "http://localhost:8000/market";

export const getMarket = async (data) => {
    try {
        const response = await axios.get(`${API_URL}/forecast`, {params:{district: data.district, crop: data.crop},});
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default getMarket;